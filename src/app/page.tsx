import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Zap, Globe, Lock } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="font-bold text-white">KB</span>
            </div>
            <span className="font-bold text-xl">Space X. KB Private Bank</span>
          </div>
          <div className="flex gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Open Account</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Start Building Your Financial Strength
          </h1>
          <p className="text-xl text-slate-400 mb-8">
            Banking, investing, and virtual cards with no minimum balance required.
            Experience the future of private banking.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/register">
              <Button size={"default"} className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                Open Account Now
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                Login
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          <Card className="glass border-white/10 bg-white/5">
            <CardHeader>
              <Shield className="w-10 h-10 text-blue-400 mb-2" />
              <CardTitle className="text-white">Secure Banking</CardTitle>
              <CardDescription className="text-slate-400">Bank-grade encryption and security protocols</CardDescription>
            </CardHeader>
          </Card>
          <Card className="glass border-white/10 bg-white/5">
            <CardHeader>
              <Zap className="w-10 h-10 text-yellow-400 mb-2" />
              <CardTitle className="text-white">Instant Transfers</CardTitle>
              <CardDescription className="text-slate-400">Send and receive money in real-time</CardDescription>
            </CardHeader>
          </Card>
          <Card className="glass border-white/10 bg-white/5">
            <CardHeader>
              <Globe className="w-10 h-10 text-green-400 mb-2" />
              <CardTitle className="text-white">Global Access</CardTitle>
              <CardDescription className="text-slate-400">Access your accounts from anywhere</CardDescription>
            </CardHeader>
          </Card>
          <Card className="glass border-white/10 bg-white/5">
            <CardHeader>
              <Lock className="w-10 h-10 text-purple-400 mb-2" />
              <CardTitle className="text-white">Private & Secure</CardTitle>
              <CardDescription className="text-slate-400">Your data is protected with advanced encryption</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-400">$0</div>
            <div className="text-slate-400">Minimum Balance</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-400">24/7</div>
            <div className="text-slate-400">Customer Support</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-400">100%</div>
            <div className="text-slate-400">Secure</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20 py-8">
        <div className="container mx-auto px-4 text-center text-slate-500">
          <p>&copy; 2024 Space X. KB Private Bank. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
