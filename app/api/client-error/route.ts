/** A page that failed on a phone tells the server why, so it shows in the logs. */
export async function POST(req: Request) {
  console.error("client-page-error", (await req.text()).slice(0, 600));
  return new Response(null, { status: 204 });
}
