import { Switch, Route } from "wouter";
import { lazy } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import CreatePost from "@/pages/create-post";
import Profile from "@/pages/profile";
import Search from "@/pages/search";
import Admin from "@/pages/admin";
import BusinessDirectory from "@/pages/business-directory";
import BusinessProfile from "@/pages/business-profile";
import CreateBusinessProfile from "@/pages/create-business-profile";
import VideoReviews from "@/pages/video-reviews";
import CreateVideoReview from "@/pages/create-video-review-simple";
import VideoCallback from "@/pages/video-callback";
import YouTubeEmbedGenerator from "@/pages/youtube-embed-generator";
import Foodies from "@/pages/foodies";
import AuthTest from "@/pages/auth-test";
import Reposts from "@/pages/reposts";
import VendastaSetup from "@/pages/vendasta-setup";
import InstagramSetup from "@/pages/instagram-setup";

const TestVocalVideo = lazy(() => import("@/pages/test-vocalvideo"));

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Always show landing for unauthenticated users */}
      <Route path="/landing" component={Landing} />
      <Route path="/auth-test" component={AuthTest} />
      
      {/* Main app routes */}
      {isLoading ? (
        <Route path="*">
          {() => <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foodio-orange mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          </div>}
        </Route>
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route component={Landing} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/create-post" component={CreatePost} />
          <Route path="/profile/:userId?" component={Profile} />
          <Route path="/search" component={Search} />
          <Route path="/admin" component={Admin} />
          <Route path="/businesses" component={BusinessDirectory} />
          <Route path="/business/:profileId">
            {(params) => <BusinessProfile params={params} />}
          </Route>
          <Route path="/create-business-profile" component={CreateBusinessProfile} />
          <Route path="/video-reviews" component={VideoReviews} />
          <Route path="/video-reviews/create" component={CreateVideoReview} />
          <Route path="/video-reviews/callback" component={VideoCallback} />
          <Route path="/youtube-embed" component={YouTubeEmbedGenerator} />
          <Route path="/test-vocalvideo" component={TestVocalVideo} />
          <Route path="/foodies" component={Foodies} />
          <Route path="/vendasta-setup" component={VendastaSetup} />
          <Route path="/instagram-setup" component={InstagramSetup} />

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
