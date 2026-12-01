export interface AuthFormState {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}
