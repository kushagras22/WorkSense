import { Label } from "@/components/ui/label";

export default function Field({ id, label, hint, error, className = "", children }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="fade-in text-sm text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}
