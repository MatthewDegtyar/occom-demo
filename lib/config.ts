// The archived demo serves its own data from app/api/mock, so the default is
// a same-origin path and needs no configuration to run or deploy.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "/api/mock"
