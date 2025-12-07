import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ClipboardCheck, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { LoginDialog } from "@/components/login-dialog";
import { FlashcardTab } from "@/components/flashcard-tab";
import { TestMenuTab } from "@/components/test-menu-tab";
import { TestInterface } from "@/components/test-interface";
import { useAuth } from "@/lib/auth-context";
import { useFlashcards } from "@/lib/flashcard-context";

type TabType = "flashcards" | "test";

export default function Home() {
  const { isLoggedIn } = useAuth();
  const { testSession } = useFlashcards();
  const [activeTab, setActiveTab] = useState<TabType>("flashcards");
  const [showLogin, setShowLogin] = useState(false);
  const [showTestInterface, setShowTestInterface] = useState(false);

  const sidebarStyle = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  const handleStartTest = () => {
    setShowTestInterface(true);
  };

  const handleCloseTest = () => {
    setShowTestInterface(false);
  };

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <AppSidebar onLogin={() => setShowLogin(true)} />
        
        <SidebarInset className="flex flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              {isLoggedIn && !showTestInterface && (
                <div className="flex gap-1">
                  <Button
                    variant={activeTab === "flashcards" ? "default" : "ghost"}
                    size="sm"
                    className="gap-2"
                    onClick={() => setActiveTab("flashcards")}
                    data-testid="button-tab-flashcards"
                  >
                    <BookOpen className="h-4 w-4" />
                    Flashcards
                  </Button>
                  <Button
                    variant={activeTab === "test" ? "default" : "ghost"}
                    size="sm"
                    className="gap-2"
                    onClick={() => setActiveTab("test")}
                    data-testid="button-tab-test"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    Test
                  </Button>
                </div>
              )}
            </div>
            <ThemeToggle />
          </header>

          <main className="flex-1 overflow-auto">
            {!isLoggedIn ? (
              <div className="flex h-full items-center justify-center p-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-md text-center"
                >
                  <Card>
                    <CardContent className="p-8">
                      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                        <BookOpen className="h-10 w-10 text-primary" />
                      </div>
                      <h2 className="mb-2 font-serif text-2xl font-bold">Welcome to Flashcard Master</h2>
                      <p className="mb-6 text-muted-foreground">
                        Create flashcards, test your knowledge, and earn coins as you learn. 
                        Log in to get started!
                      </p>
                      <Button 
                        className="w-full gap-2" 
                        onClick={() => setShowLogin(true)}
                        data-testid="button-welcome-login"
                      >
                        <LogIn className="h-4 w-4" />
                        Log In to Start Learning
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            ) : showTestInterface && testSession ? (
              <TestInterface onClose={handleCloseTest} />
            ) : (
              <div className="h-full p-6">
                <AnimatePresence mode="wait">
                  {activeTab === "flashcards" ? (
                    <motion.div
                      key="flashcards"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="h-full"
                    >
                      <FlashcardTab />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="test"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="h-full"
                    >
                      <TestMenuTab onStartTest={handleStartTest} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>

      <LoginDialog open={showLogin} onOpenChange={setShowLogin} />
    </SidebarProvider>
  );
}
