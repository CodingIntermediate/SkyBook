import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { initializeApp } from 'firebase-admin/app';
import { Duffel } from '@duffel/api';

initializeApp();
const db = getFirestore();

/**
 * Trigger: When a new booking is created.
 * Action: Create an in-app notification for the user.
 */
export const onBookingCreated = onDocumentCreated('bookings/{bookingId}', async (event) => {
  const booking = event.data.data();
  const userId = booking.userId;

  if (!userId) return;

  try {
    await db.collection('notifications').add({
      userId,
      message: `✈️ Booking confirmed! Flight: ${booking.flightDetails?.flightNo} - ${booking.flightDetails?.origin} to ${booking.flightDetails?.destination}`,
      type: 'success',
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });
    console.log(`Notification created for booking ${event.params.bookingId}`);
  } catch (err) {
    console.error('Error creating notification:', err);
  }
});

/**
 * HTTPS Callable: Search for real flights via Duffel
 */
export const searchFlights = onCall({ secrets: ['DUFFEL_ACCESS_TOKEN'] }, async (request) => {
  const { originCode, destinationCode, departureDate, adults = 1, travelClass = 'ECONOMY' } = request.data;

  if (!originCode || !destinationCode || !departureDate) {
    throw new HttpsError('invalid-argument', 'Missing search parameters (originCode, destinationCode, departureDate).');
  }

  // Support both Firebase Secrets (live) and process.env (local/emulator)
  const duffelToken = process.env.DUFFEL_ACCESS_TOKEN || process.env.VITE_DUFFEL_ACCESS_TOKEN;
  if (!duffelToken) {
    throw new HttpsError('failed-precondition', 'Duffel Access Token not configured.');
  }

  const duffel = new Duffel({ token: duffelToken });

  try {
    // 1. Create an Offer Request
    const offerRequest = await duffel.offerRequests.create({
      slices: [
        {
          origin: originCode.toUpperCase(),
          destination: destinationCode.toUpperCase(),
          departure_date: departureDate,
        },
      ],
      passengers: Array.from({ length: adults }, () => ({ type: 'adult' })),
      cabin_class: travelClass.toLowerCase(),
    });

    // 2. Fetch the Offers (Duffel search results)
    const offers = offerRequest.data.offers;

    // 3. Map Duffel Offers to our app's Flight structure
    return offers.map((offer) => {
      const slice = offer.slices[0];
      const segment = slice.segments[0];
      const lastSegment = slice.segments[slice.segments.length - 1];
      const owner = offer.owner;

      return {
        id: offer.id,
        airline: owner.name,
        airlineLogo: owner.logo_symbol_url,
        flightNo: segment.operating_carrier_flight_number || segment.marketing_carrier_flight_number,
        origin: segment.origin.city_name || segment.origin.name,
        originCode: segment.origin.iata_code,
        destination: lastSegment.destination.city_name || lastSegment.destination.name,
        destinationCode: lastSegment.destination.iata_code,
        departureTime: segment.departing_at,
        arrivalTime: lastSegment.arriving_at,
        duration: 0, // Duffel total_duration is in ISO8601 (e.g. PT2H30M)
        price: parseFloat(offer.total_amount),
        currency: offer.total_currency,
        class: travelClass.charAt(0).toUpperCase() + travelClass.slice(1).toLowerCase(),
        seats: 9, // API usually returns max available
        status: 'scheduled',
        isReal: true,
      };
    });
  } catch (err) {
    console.error('Duffel API Error:', err.message, err.errors);
    throw new HttpsError('internal', `Duffel API failed: ${err.message}`);
  }
});
