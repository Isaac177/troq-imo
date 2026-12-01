export default function AuthFormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-label text-destructive">
      {message}
    </p>
  );
}
