export class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export function translateError(err) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return {
      status: 400,
      body: {
        error: "Malformed JSON in request body",
        details: { body: "Check JSON syntax, quotes, and commas" }
      }
    };
  }

  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return { status: err.status, body };
  }

  if (err?.name === "ValidationError" && err.errors) {
    const details = {};
    for (const [field, fieldErr] of Object.entries(err.errors)) {
      details[field] = fieldErr.message;
    }
    return {
      status: 400,
      body: {
        error: "Validation failed",
        details
      }
    };
  }

  if (err?.name === "CastError") {
    const field = err.path === "_id" ? "id" : err.path || "parameter";
    return {
      status: 400,
      body: {
        error: `Invalid ${field} format`,
        details: { [field]: `Value '${err.value}' is not a valid ${err.kind || "identifier"}` }
      }
    };
  }

  if (err?.code === 11000) {
    const keySource = err.keyValue || err.keyPattern || {};
    const fields = Object.keys(keySource);
    const details = {};

    if (fields.includes("title") && fields.includes("author")) {
      details.title = "A book with this title already exists for this author";
    } else if (fields.length > 0) {
      for (const field of fields) {
        details[field] = `Duplicate value for '${field}'`;
      }
    }

    return {
      status: 409,
      body: {
        error: "Resource already exists",
        details: Object.keys(details).length > 0 ? details : { conflict: "Duplicate key constraint violated" }
      }
    };
  }

  return {
    status: 500,
    body: {
      error: "Internal server error"
    }
  };
}