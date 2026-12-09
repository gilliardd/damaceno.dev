import { lazy, Suspense } from "react";
import { Switch, Route } from "wouter";
import { TrackingScripts } from "@/components/TrackingScripts";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/not-found";

// O painel sai do bundle do site e só baixa quando aberto
const Login = lazy(() => import("@/pages/Login").then((m) => ({ default: m.Login })));
const Admin = lazy(() => import("@/pages/Admin").then((m) => ({ default: m.Admin })));

function App() {
  return (
    <>
      <TrackingScripts />
      <Suspense fallback={null}>
        <Switch>
          <Route path="/"><Home lang="pt" /></Route>
          <Route path="/en"><Home lang="en" /></Route>
          <Route path="/es"><Home lang="es" /></Route>
          <Route path="/login" component={Login} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </>
  );
}

export default App;
