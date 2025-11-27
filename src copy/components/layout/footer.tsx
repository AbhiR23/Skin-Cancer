export function Footer() {
  return (
    <footer className="bg-card border-t mt-auto">
      <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
        <p className="font-semibold">Disclaimer: This tool does not provide medical diagnosis.</p>
        <p>
          DermoAI is for informational purposes only. Always consult a qualified healthcare professional for medical advice.
        </p>
        <p className="mt-4">&copy; {new Date().getFullYear()} DermoAI. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
