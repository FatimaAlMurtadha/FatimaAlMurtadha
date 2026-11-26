import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../app/App";
import { AppProviders } from "../app/AppProviders";

/** Renders the full application as it runs in the browser. */
export function renderApp() {
  const user = userEvent.setup();
  const result = render(
    <AppProviders>
      <App />
    </AppProviders>,
  );
  return { user, ...result };
}
