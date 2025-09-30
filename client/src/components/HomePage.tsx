import { Button } from "@/components/ui/button";
import { Globe, Lock, Eye, Users } from "lucide-react";
import heroImage from "@assets/20250929_1404_Connected World Interaction_remix_01k6as38q6fphbtt7v17vxjzy3_1759218534092.png";

export default function HomePage({ onGetStarted }: { onGetStarted?: () => void }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Wash */}
        <div className="absolute inset-0">
          <img 
            src={heroImage} 
            alt="Global connections" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
        </div>

        {/* Animated Particles */}
        <div className="absolute inset-0 opacity-30">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-primary rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Globe className="w-16 h-16 text-primary" />
            <h1 className="font-accent font-bold text-6xl md:text-7xl text-white">
              Chatty
            </h1>
          </div>
          
          <p className="text-3xl md:text-4xl font-accent font-semibold text-white mb-4">
            Connect with friends around the world
          </p>
          
          <p className="text-lg md:text-xl text-white/90 mb-12 max-w-2xl mx-auto">
            Secure, encrypted messaging that disappears after reading. 
            Find friends with unique codes and enjoy truly private conversations.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="text-lg px-8 h-12"
              onClick={() => onGetStarted?.()}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 h-12 backdrop-blur-md bg-white/10 border-white/20 text-white hover:bg-white/20"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-md p-6">
              <Lock className="w-8 h-8 text-primary mb-3 mx-auto" />
              <h3 className="font-semibold text-lg text-white mb-2">End-to-End Encrypted</h3>
              <p className="text-white/80 text-sm">Your messages are secured with custom cipher encryption</p>
            </div>
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-md p-6">
              <Eye className="w-8 h-8 text-primary mb-3 mx-auto" />
              <h3 className="font-semibold text-lg text-white mb-2">View Once Messages</h3>
              <p className="text-white/80 text-sm">Messages disappear after being read for maximum privacy</p>
            </div>
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-md p-6">
              <Users className="w-8 h-8 text-primary mb-3 mx-auto" />
              <h3 className="font-semibold text-lg text-white mb-2">Smart Suggestions</h3>
              <p className="text-white/80 text-sm">Connect with suggested friends based on mutual connections</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
