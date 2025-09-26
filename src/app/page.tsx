import { BmiCalculator } from "@/components/bmi-calculator";

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8 md:py-16">
        <div className="text-center mb-12">
            <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">
                Visualize<span className="text-primary">My</span>BMI
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
                An intelligent BMI calculator that not only computes your Body Mass Index but also provides a clear, personalized, and AI-optimized visual guide to your health.
            </p>
        </div>
        <BmiCalculator />
    </main>
  );
}
