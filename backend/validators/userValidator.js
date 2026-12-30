export const validateProfileUpdate = (data) => {
  const errors = {};

  if (
    Object.prototype.hasOwnProperty.call(data, "name")
  ) {
    if (typeof data.name !== "string") {
      errors.name = "Name must be a string";
    } else {
      const name = data.name.trim();

      if (name.length < 2 || name.length > 50) {
        errors.name = "Name must be between 2 and 50 characters";
      }
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(data, "bio")
  ) {
    if (typeof data.bio !== "string") {
      errors.bio = "Bio must be a string";
    } else if (data.bio.trim().length > 250) {
      errors.bio = "Bio cannot exceed 250 characters";
    }
  }

  if (
    !Object.prototype.hasOwnProperty.call(data, "name") &&
    !Object.prototype.hasOwnProperty.call(data, "bio")
  ) {
    errors.general = "At least one field is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};