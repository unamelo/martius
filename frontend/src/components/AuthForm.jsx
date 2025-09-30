import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

/**
 * AuthForm component for handling user authentication.
 */
export default function AuthForm ({ route, method, onTabSwitch }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let result;
      
      if (method === "login") {
        result = await login(username, password);
        if (result.success) {
          navigate("/");
        } else {
          alert(result.error);
        }
      } else {
        // Registration
        result = await register(username, password);
        if (result.success) {
          // Successful registration, switch to login tab
          if (onTabSwitch) {
            onTabSwitch("login");
          } else {
            navigate("/login");
          }
        } else {
          alert(result.error);
        }
      }
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const formName = method === "login" ? "Login" : "Create an account";
  const formText =
    method === "login"
      ? "Enter your credentials to sign in"
      : "Enter your details to get started";
  const switchText =
    method === "login" ? "Don't have an account?" : "Already have an account?";
  const switchAction = method === "login" ? "Register" : "Login";
  const switchTab = method === "login" ? "register" : "login";

  return (
    <Card className="border-gray-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle>{formName}</CardTitle>
        <CardDescription>{formText}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form id="auth-form" onSubmit={handleSubmit}>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button
          className="w-full bg-gray-900 hover:bg-gray-800"
          type="submit"
          form="auth-form"
          disabled={loading}
        >
          {loading
            ? `${method === "login" ? "Logging in..." : "Registering..."}`
            : method.charAt(0).toUpperCase() + method.slice(1)}
        </Button>
        {onTabSwitch && (
          <div className="text-center text-sm text-gray-600">
            {switchText}{" "}
            <button
              onClick={() => onTabSwitch(switchTab)}
              className="font-medium text-gray-900 hover:underline"
              type="button"
            >
              {switchAction}
            </button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
