import validator from "validator";

export const validateEmail = (email) => {
  if (!email || typeof email !== "string") {
    return false;
  }

  return validator.isEmail(email.trim());
};

export const validatePassword = (password) => {
  if (!password || typeof password !== "string") {
    return false;
  }

  return (
    password.length >= 8 &&
    password.length <= 72 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

export const validateRegisterInput = ({
  name,
  email,
  password,
}) => {
  const errors = {};

  if (
    !name ||
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 50
  ) {
    errors.name = "Name must contain 2 to 50 characters";
  }

  if (!validateEmail(email)) {
    errors.email = "Please enter a valid email address";
  }

  if (!validatePassword(password)) {
    errors.password =
      "Password must contain at least 8 characters, uppercase, lowercase and number";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLoginInput = ({ email, password }) => {
  const errors = {};

  if (!validateEmail(email)) {
    errors.email = "Please enter a valid email";
  }

  if (!password || typeof password !== "string") {
    errors.password = "Password is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};