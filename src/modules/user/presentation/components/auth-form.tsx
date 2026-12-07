"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "../../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { loginAction, registerAction } from "../actions/auth-actions";
import type { AuthFormState } from "../actions/auth-form-state";

const COPY = {
  login: {
    title: "Entrar",
    description: "Acesse o seu Routine Manager.",
    submit: "Entrar",
    action: loginAction,
    passwordAutoComplete: "current-password",
    alternativeText: "Ainda não tem conta?",
    alternativeLabel: "Criar conta",
    alternativeHref: "/register",
  },
  register: {
    title: "Criar conta",
    description: "Comece a organizar a sua rotina.",
    submit: "Criar conta",
    action: registerAction,
    passwordAutoComplete: "new-password",
    alternativeText: "Já tem conta?",
    alternativeLabel: "Entrar",
    alternativeHref: "/login",
  },
} as const;

interface AuthFormProps {
  mode: keyof typeof COPY;
}

const INITIAL_STATE: AuthFormState = {};

export function AuthForm({ mode }: AuthFormProps) {
  const copy = COPY[mode];
  const [state, formAction, isPending] = useActionState(
    copy.action,
    INITIAL_STATE,
  );

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{copy.title}</CardTitle>
        <CardDescription>{copy.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            {state.fieldErrors?.email && (
              <p className="text-sm text-destructive">
                {state.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={copy.passwordAutoComplete}
              required
            />
            {state.fieldErrors?.password && (
              <p className="text-sm text-destructive">
                {state.fieldErrors.password[0]}
              </p>
            )}
          </div>

          {state.error && (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          )}
          {state.message && <p className="text-sm">{state.message}</p>}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Aguarde..." : copy.submit}
          </Button>
        </form>

        <p className="mt-4 text-sm text-muted-foreground">
          {copy.alternativeText}{" "}
          <Link href={copy.alternativeHref} className="underline">
            {copy.alternativeLabel}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
