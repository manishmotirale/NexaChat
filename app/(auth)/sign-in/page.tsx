"use client";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import React, { useState } from "react";
import { toast } from "sonner";

const SignInPage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGitHubSignIn = async () => {
    setIsLoading(true);
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
      });
    } catch (error) {
      console.error("GitHub sign-in error:", error);
      toast.error("Failed to sign in with GitHub");
      setIsLoading(false);
    }
  };

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 font-sans antialiased selection:bg-primary/20 overflow-hidden">
      {/* Subtle background brand glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-500/5 blur-[150px] rounded-full pointer-events-none" />

      {/* Top Left Global Branding Layer */}
      <div className="absolute top-6 left-6 z-50 flex items-center gap-3">
        <Image
          src="/logo.png"
          alt="NexaChat Icon"
          width={48}
          height={48}
          className="rounded-full object-contain drop-shadow-sm hover:scale-105 transition-transform duration-300"
          priority
        />
        <span className="text-xl font-extrabold tracking-tight text-foreground">
          Nexa
          <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
            Chat
          </span>
        </span>
      </div>

      {/* Top Right Theme Toggle */}
      <div className="absolute top-6 right-6 z-50">
        <ModeToggle />
      </div>

      {/* Main Authentication Container Card */}
      <div className="relative z-10 w-full max-w-xl mx-auto border border-border bg-card text-card-foreground rounded-3xl p-8 md:p-12 shadow-xl shadow-foreground/5 flex flex-col justify-between min-h-[440px]">
        {/* Content Area */}
        <div className="space-y-8 my-auto">
          <div className="space-y-3">
            {/* Clean Tailwind Text Brand Alignment */}
            <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl leading-tight">
              Welcome back to{" "}
              <span className="inline-block tracking-tighter">
                Nexa
                <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                  Chat
                </span>
              </span>
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-md pt-1">
              Sign in below to restore your conversations. We&apos;ll increase
              your message limits if you do 😉
            </p>
          </div>

          <div className="space-y-4">
            <Button
              variant="default"
              disabled={isLoading}
              className="w-full h-14 gap-3 text-base font-bold tracking-wide transition-all duration-200 shadow-md active:scale-[0.99] bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer rounded-2xl px-8 flex flex-row justify-center items-center"
              onClick={handleGitHubSignIn}
            >
              {isLoading ? (
                <Spinner className="h-5 w-5" />
              ) : (
                <Image
                  src="/github.svg"
                  alt="GitHub Logo"
                  width={24}
                  height={24}
                  className="object-contain shrink-0 brightness-0 invert"
                />
              )}
              <span className="font-bold">
                {isLoading ? "Redirecting to GitHub..." : "Sign in with GitHub"}
              </span>
            </Button>
          </div>
        </div>

        {/* Footer info text */}
        <div className="text-xs text-muted-foreground/60 text-center pt-6 border-t border-border mt-6">
          By continuing, you agree to NexaChat&apos;s Terms of Service and
          Privacy Policy.
        </div>
      </div>
    </section>
  );
};

export default SignInPage;
