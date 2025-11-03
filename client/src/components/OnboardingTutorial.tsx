import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Shield, Clock, UserPlus, Lock, Globe } from "lucide-react";

interface OnboardingTutorialProps {
  open: boolean;
  onClose: () => void;
}

const tutorialSteps = [
  {
    icon: Globe,
    title: "Welcome to Chatty!",
    description: "Connect with friends around the world through secure, ephemeral messaging. Let's show you how it works.",
  },
  {
    icon: UserPlus,
    title: "Share Your Unique Code",
    description: "You have a unique code (like CHAT-1234-5678). Share this with friends so they can add you. No phone numbers or emails needed!",
  },
  {
    icon: Lock,
    title: "End-to-End Encryption",
    description: "Every message is encrypted with your personal cipher key before it leaves your device. Only you and your friend can read the messages.",
  },
  {
    icon: Clock,
    title: "24-Hour Ephemeral Messages",
    description: "All messages automatically disappear after 24 hours. Your conversations stay private and don't leave a permanent trail.",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "We collect minimal data and never store unencrypted messages. Block unwanted users anytime. Your privacy is our priority.",
  },
];

export default function OnboardingTutorial({ open, onClose }: OnboardingTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem("chatty_onboarding_completed", "true");
      onClose();
    }
  };

  const handleSkip = () => {
    localStorage.setItem("chatty_onboarding_completed", "true");
    onClose();
  };

  const step = tutorialSteps[currentStep];
  const Icon = step.icon;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-onboarding">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10">
              <Icon className="w-12 h-12 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl" data-testid="text-tutorial-title">
            {step.title}
          </DialogTitle>
          <DialogDescription className="text-center text-base" data-testid="text-tutorial-description">
            {step.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-center gap-2 my-4">
          {tutorialSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentStep
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted"
              }`}
            />
          ))}
        </div>

        <DialogFooter className="flex gap-2 sm:justify-between">
          <Button
            variant="ghost"
            onClick={handleSkip}
            data-testid="button-skip-tutorial"
          >
            Skip
          </Button>
          <Button
            onClick={handleNext}
            data-testid="button-next-tutorial"
          >
            {currentStep < tutorialSteps.length - 1 ? "Next" : "Get Started"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
