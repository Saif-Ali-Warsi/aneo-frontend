import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

const Navbar = lazy(() => import("./components/Navbar"));
const TodoApp = lazy(() => import("./components/TodoApp"));
const Dashboard = lazy(() => import("./components/Dashboard"));

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navbar />}>
            <Route
              path="/dashboard"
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
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
