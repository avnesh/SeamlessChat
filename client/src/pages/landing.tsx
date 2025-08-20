import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Shield, Zap, Users, Globe, CheckCircle } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-8 w-8 text-[#10A37F]" />
            <h1 className="text-2xl font-bold text-[#10A37F]">SeamLess Chat</h1>
          </div>
          <Button 
            onClick={() => window.location.href = '/login'}
            className="bg-[#10A37F] hover:bg-[#19C37D] text-white"
            data-testid="button-login"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Multi-LLM Chat Platform with Intelligent Failover
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
            Chat with multiple AI providers seamlessly. Our intelligent failover system automatically switches between Groq, OpenAI, and Claude to ensure uninterrupted conversations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/signup'}
              className="bg-[#10A37F] hover:bg-[#19C37D] text-white px-8 py-4 text-lg"
              data-testid="button-get-started"
            >
              Sign Up Free
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => window.location.href = '/login'}
              className="px-8 py-4 text-lg border-[#10A37F] text-[#10A37F] hover:bg-[#10A37F] hover:text-white"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white dark:bg-slate-900">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12">Why Choose SeamLess Chat?</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <Zap className="h-12 w-12 text-[#10A37F] mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-3">Lightning Fast</h4>
                <p className="text-slate-600 dark:text-slate-300">
                  Groq-powered responses in milliseconds with automatic failover to OpenAI and Claude
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 text-[#10A37F] mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-3">Reliable & Secure</h4>
                <p className="text-slate-600 dark:text-slate-300">
                  Enterprise-grade security with encrypted conversations and robust authentication
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 text-[#10A37F] mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-3">Multi-Provider</h4>
                <p className="text-slate-600 dark:text-slate-300">
                  Access to Groq, OpenAI GPT-4, and Claude 3 with intelligent provider switching
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Provider Showcase */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h3 className="text-3xl font-bold mb-8">Powered by Leading AI Providers</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#10A37F] rounded-full flex items-center justify-center mb-4">
                <Globe className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Groq</h4>
              <p className="text-slate-600 dark:text-slate-300">Ultra-fast inference with specialized hardware</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#10A37F] rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold mb-2">OpenAI</h4>
              <p className="text-slate-600 dark:text-slate-300">Industry-leading GPT-4 models</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#10A37F] rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Claude</h4>
              <p className="text-slate-600 dark:text-slate-300">Advanced reasoning and safety</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features List */}
      <section className="py-16 px-4 bg-white dark:bg-slate-900">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-3xl font-bold text-center mb-12">Everything You Need</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              "Real-time streaming responses",
              "Automatic provider failover",
              "Chat history and search",
              "Dark/light mode support",
              "Mobile-responsive design",
              "Export conversations",
              "Admin panel for teams",
              "Enterprise security"
            ].map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-[#10A37F]" />
                <span className="text-slate-700 dark:text-slate-300">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-[#10A37F] to-[#19C37D]">
        <div className="container mx-auto text-center max-w-3xl">
          <h3 className="text-3xl font-bold text-white mb-6">
            Ready to Experience Seamless AI Chat?
          </h3>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of users who trust SeamLess Chat for reliable, fast AI conversations
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/signup'}
            className="bg-white text-[#10A37F] hover:bg-slate-100 px-8 py-4 text-lg font-semibold"
            data-testid="button-start-chatting"
          >
            Start Chatting Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-slate-50 dark:bg-slate-900">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <MessageSquare className="h-6 w-6 text-[#10A37F]" />
            <span className="text-lg font-semibold">SeamLess Chat</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            © 2024 SeamLess Chat. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
