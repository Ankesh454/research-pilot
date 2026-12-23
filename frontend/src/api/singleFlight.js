export const createSingleFlight = () => {
  let inFlight = null;
  return (operation) => {
    if (!inFlight) {
      inFlight = Promise.resolve()
        .then(operation)
        .finally(() => { inFlight = null; });
    }
    return inFlight;
  };
};
