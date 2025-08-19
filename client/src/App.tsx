import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import TechnologyTrack from "@/pages/technology-track";
import SoftSkills from "@/pages/soft-skills";
import CompanyCulture from "@/pages/company-culture";
import ResourceLibrary from "@/pages/resource-library";
import ProgressReport from "@/pages/progress-report";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/technology-track" component={TechnologyTrack} />
      <Route path="/soft-skills" component={SoftSkills} />
      <Route path="/company-culture" component={CompanyCulture} />
      <Route path="/resource-library" component={ResourceLibrary} />
      <Route path="/progress-report" component={ProgressReport} />
      <Route component={NotFound} />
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
