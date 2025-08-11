import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Search from "@/pages/search";
import Admin from "@/pages/admin";
import BusinessDirectory from "@/pages/business-directory";
import BusinessProfile from "@/pages/business-profile";
import CreateBusinessProfile from "@/pages/create-business-profile";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route component={NotFound} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/profile/:userId?" component={Profile} />
          <Route path="/search" component={Search} />
          <Route path="/admin" component={Admin} />
          <Route path="/businesses" component={BusinessDirectory} />
          <Route path="/business/:profileId">
            {(params) => <BusinessProfile params={params} />}
          </Route>
          <Route path="/create-business-profile" component={CreateBusinessProfile} />
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
