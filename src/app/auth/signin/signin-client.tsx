"use client";

import { Suspense, useEffect, useState } from "react";
import { getProviders } from "next-auth/react";
import { Tabs } from "@heroui/react";
import LoginForm from "@/components/auth/login-form";
import LoginButton from "@/components/buttons/login-button";
import RegisterForm from "@/components/auth/register-form";

type Providers = NonNullable<Awaited<ReturnType<typeof getProviders>>>;

export function SignInClient() {
  const [providers, setProviders] = useState<Providers[string][]>([]);

  useEffect(() => {
    void getProviders().then((response) => {
      if (response) {
        setProviders(Object.values(response).filter((provider) => provider && provider.id !== "dreamk-credentials"));
      }
    });
  }, []);

  return (
    <>
      <Tabs variant="secondary" defaultSelectedKey="login">
        <Tabs.List aria-label="登录或注册">
          <Tabs.Tab id="login">
            登录
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="register">
            注册
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="login">
          <Suspense>
            <LoginForm />
          </Suspense>
        </Tabs.Panel>
        <Tabs.Panel id="register">
          <Suspense>
            <RegisterForm />
          </Suspense>
        </Tabs.Panel>
      </Tabs>
      {providers.length > 0 && (
        <section className="field-auth__providers" aria-labelledby="provider-title">
          <h2 className="field-kicker" id="provider-title">也可以使用第三方账号</h2>
          <div className="field-auth__provider-list">
            {providers.map((provider) => <LoginButton auth={provider} key={provider.id} />)}
          </div>
        </section>
      )}
    </>
  );
}
