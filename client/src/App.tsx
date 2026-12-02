import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Works, { Ideas } from "./pages/Works";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import WorkDetail from "./pages/WorkDetail";
import { lazy, Suspense } from "react";
import { Router as WouterRouter } from "wouter";

const PruebaMatts = lazy(() => import("./pages/prueba-matts"));

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/work"} component={Works} />
      <Route path="/ideas" component={Ideas} />
      <Route path="/real-times"><Redirect to="/ideas" replace /></Route>
      <Route path={"/about"} component={About} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/work/:slug"} component={WorkDetail} />
      <Route path={"/404"} component={NotFound} />
      {/* Desactivar esta ruta para ocultar la prueba de Matt’s. */}
      <Route path="/prueba-matts"><Suspense fallback={<p role="status" className="p-8">Cargando Matt’s…</p>}><PruebaMatts /></Suspense></Route>
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base="/carpeta">
      <ErrorBoundary>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </WouterRouter>
  );
}

export default App;
