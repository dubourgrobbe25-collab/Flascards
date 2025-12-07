import { useState } from "react";
import { motion } from "framer-motion";
import { 
  GraduationCap, 
  Sparkles, 
  Coins, 
  LogIn, 
  LogOut,
  ChevronDown,
  ChevronUp,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth-context";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface AppSidebarProps {
  onLogin: () => void;
}

export function AppSidebar({ onLogin }: AppSidebarProps) {
  const { user, isLoggedIn, logout, activatePro } = useAuth();
  const [code, setCode] = useState("");
  const [proExpanded, setProExpanded] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [isActivating, setIsActivating] = useState(false);

  const handleActivateCode = async () => {
    setIsActivating(true);
    const result = await activatePro(code.trim());
    setIsActivating(false);
    
    if (result.success) {
      setCode("");
      setCodeError("");
    } else {
      setCodeError(result.error || "Invalid code. Try again.");
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold">Flashcard Master</h1>
            <p className="text-xs text-muted-foreground">Learn smarter</p>
          </div>
        </motion.div>
      </SidebarHeader>

      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupContent className="space-y-4">
            {!isLoggedIn ? (
              <Button 
                onClick={onLogin} 
                className="w-full gap-2"
                data-testid="button-login"
              >
                <LogIn className="h-4 w-4" />
                Log In
              </Button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-sidebar-accent p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium" data-testid="text-username">{user?.username}</p>
                      <p className="text-xs text-muted-foreground">
                        {user?.isPro ? "PRO Member" : "Free Plan"}
                      </p>
                    </div>
                  </div>
                  {user?.isPro && (
                    <Badge variant="default" className="bg-gradient-to-r from-amber-500 to-orange-500">
                      <Sparkles className="mr-1 h-3 w-3" />
                      PRO
                    </Badge>
                  )}
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogout}
                  className="w-full gap-2"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </Button>
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupContent>
            <div className="flex items-center justify-between rounded-lg bg-sidebar-accent p-3">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-amber-500" />
                <span className="text-sm font-medium">Coins</span>
              </div>
              <motion.span
                key={user?.coins || 0}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="text-lg font-bold"
                data-testid="text-coins"
              >
                {user?.coins || 0}
              </motion.span>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {isLoggedIn && !user?.isPro && (
          <SidebarGroup>
            <SidebarGroupContent>
              <Collapsible open={proExpanded} onOpenChange={setProExpanded}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between gap-2" data-testid="button-pro-expand">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <span>Upgrade to PRO</span>
                    </div>
                    {proExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-3">
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                    <p className="mb-2 text-sm font-semibold text-amber-600 dark:text-amber-400">PRO Benefits</p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li>200 questions/day (vs 30)</li>
                      <li>Unlimited cards per set</li>
                      <li>Priority support</li>
                    </ul>
                    <p className="mt-2 text-sm font-bold">Only 3 / month</p>
                  </div>
                  <div className="space-y-2">
                    <Input
                      placeholder="Enter activation code"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setCodeError("");
                      }}
                      disabled={isActivating}
                      data-testid="input-pro-code"
                    />
                    {codeError && (
                      <p className="text-xs text-destructive">{codeError}</p>
                    )}
                    <Button 
                      onClick={handleActivateCode} 
                      className="w-full"
                      disabled={isActivating || !code.trim()}
                      data-testid="button-activate-code"
                    >
                      {isActivating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Activating...
                        </>
                      ) : (
                        "Activate Code"
                      )}
                    </Button>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {isLoggedIn && user?.isPro && (
          <SidebarGroup>
            <SidebarGroupContent>
              <div className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/20 to-orange-500/20 p-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  <span className="font-semibold">PRO Active</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enjoy unlimited learning!
                </p>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <p className="text-center text-xs text-muted-foreground">
          Learn smarter, not harder
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
