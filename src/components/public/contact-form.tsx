"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContactForm, type ContactFormState } from "@/actions/messages";

interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setError,
  } = useForm<ContactFields>();

  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = handleSubmit((values, event) => {
    // Build the payload synchronously at submit time (the native event's
    // target is only valid during dispatch).
    const form = event?.target as HTMLFormElement | undefined;
    const formData = new FormData(form);
    for (const [key, value] of Object.entries(values)) {
      formData.set(key, value);
    }
    const honeypot = form?.elements.namedItem("website");
    formData.set(
      "website",
      honeypot instanceof HTMLInputElement ? honeypot.value : "",
    );

    startTransition(async () => {
      let result: ContactFormState;
      try {
        result = await submitContactForm(null, formData);
      } catch {
        result = { ok: false, error: "Something went wrong. Please try again." };
      }

      if (result.ok) {
        setSubmitted(true);
        toast.success("Message sent — thank you! I'll get back to you soon.");
        reset();
      } else {
        if (result.fieldErrors) {
          for (const [field, message] of Object.entries(result.fieldErrors)) {
            setError(field as keyof ContactFields, { message });
          }
        }
        toast.error(result.error ?? "Something went wrong. Please try again.");
      }
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {/* Honeypot — hidden from humans, catches bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="Your name"
            className="h-10 bg-white/80 shadow-sm dark:bg-background/40"
            aria-invalid={Boolean(errors.name)}
            {...register("name", {
              required: "Please enter your name.",
              maxLength: { value: 120, message: "Name is too long." },
            })}
          />
          {errors.name ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10 bg-white/80 shadow-sm dark:bg-background/40"
            aria-invalid={Boolean(errors.email)}
            {...register("email", {
              required: "Please enter your email.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address.",
              },
            })}
          />
          {errors.email ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input
          id="contact-subject"
          placeholder="What's this about?"
          className="h-10 bg-white/80 shadow-sm dark:bg-background/40"
          aria-invalid={Boolean(errors.subject)}
          {...register("subject", {
            required: "Please enter a subject.",
            maxLength: { value: 200, message: "Subject is too long." },
          })}
        />
        {errors.subject ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.subject.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder="Tell me about your project or question..."
          className="min-h-32 bg-white/80 shadow-sm dark:bg-background/40"
          aria-invalid={Boolean(errors.message)}
          {...register("message", {
            required: "Please enter a message.",
            minLength: {
              value: 10,
              message: "Message must be at least 10 characters.",
            },
            maxLength: {
              value: 5000,
              message: "Message is too long (max 5000).",
            },
          })}
        />
        {errors.message ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {submitted ? (
        <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">
          Your message has been received — thank you!
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-10 px-4 shadow-sm shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30"
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Send data-icon="inline-start" />
          )}
          {pending ? "Sending..." : "Send Message"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Usually answered within a couple of days.
        </p>
      </div>
    </form>
  );
}
