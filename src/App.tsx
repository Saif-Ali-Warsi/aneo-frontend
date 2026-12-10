import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

const TodoApp = lazy(() => import("./components/TodoApp"));
const Dashboard = lazy(() => import("./components/Dashboard"));

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback={"Please wait"}>
                <Dashboard />
              </Suspense>
            }
          ></Route>
          <Route
            path="/todo"
            element={
              <Suspense fallback={"Please wait"}>
                <TodoApp />
              </Suspense>
            }
          ></Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
