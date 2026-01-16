// app/api/kontakt/route.js

export async function POST(req) {
  try {
    // Pobieramy dane z body
    const body = await req.json();

    // Tutaj możesz robić cokolwiek z danymi, np. zapis do DB
    console.log("Otrzymane dane:", body);

    // Zwracamy odpowiedź JSON
    return new Response(JSON.stringify({
      success: true,
      received: body
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({
      success: false,
      error: "Nieprawidłowe dane"
    }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
