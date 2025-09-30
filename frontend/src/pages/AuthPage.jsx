"use client"

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthForm from "@/components/AuthForm";

/**
 * Login and Registration page component.
 */
export default function AuthPage() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left column with form */}
      <div className="flex flex-1 items-center justify-center bg-[#FFF9E6] p-6 relative overflow-hidden">
        {/* Decorative bubbles for left column */}
        <div className="absolute left-5 top-5 h-32 w-32 rounded-full bg-white opacity-20"></div>
        <div className="absolute right-10 top-40 h-24 w-24 rounded-full bg-white opacity-15"></div>
        <div className="absolute left-20 bottom-20 h-40 w-40 rounded-full bg-white opacity-10"></div>
        
        <div className="w-full max-w-md relative z-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Welcome</h1>
            <p className="mt-2 text-gray-600">Sign in to your account or create a new one</p>
          </div>

          <Tabs defaultValue="login" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/50">
              <TabsTrigger value="login" className="data-[state=active]:bg-white">
                Login
              </TabsTrigger>
              <TabsTrigger value="register" className="data-[state=active]:bg-white">
                Register
              </TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <AuthForm route="/token/" method="login" onTabSwitch={setActiveTab} />
            </TabsContent>
            <TabsContent value="register">
              <AuthForm route="/users/register" method="register" onTabSwitch={setActiveTab} />
            </TabsContent>
          </Tabs>
        </div>
        <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-white opacity-10"></div>
      </div>

      {/* Right column with minimal design */}
      <div className="flex flex-1 items-center justify-center bg-white p-6 relative overflow-hidden">
        <div className="relative h-full w-full">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-[400px] w-[400px]">
              <div className="absolute left-10 top-10 h-40 w-40 rounded-full bg-[#FFF9E6] opacity-60"></div>
              <div className="absolute bottom-10 right-10 h-60 w-60 rounded-full bg-[#FFF9E6] opacity-80"></div>
              <div className="absolute left-40 top-40 h-20 w-20 rounded-full bg-[#FFF9E6]/50"></div>
              <div className="absolute bottom-20 left-20 h-32 w-32 rounded-full bg-[#FFF9E6]/70"></div>
              <div className="absolute right-20 top-20 h-24 w-24 rounded-full bg-[#FFF9E6]/60"></div>
            </div>
          </div>
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <p className="text-sm text-gray-400">© 2025 Martius. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}