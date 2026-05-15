import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import Index from "./pages/index";
import TermosPage from "./pages/termos";
import PrivacidadePage from "./pages/privacidade";
import AdminLogin from "./pages/admin/login";
import AdminDashboard from "./pages/admin/index";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/termos" component={TermosPage} />
        <Route path="/privacidade" component={PrivacidadePage} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={AdminDashboard} />
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
