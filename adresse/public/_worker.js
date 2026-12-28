// Sender hver forespørgsel uændret videre: metode, cookies, indhold og streaming.
const adresse = {
  fetch(request, env) {
    return env.SITE.fetch(request);
  },
};

export default adresse;
