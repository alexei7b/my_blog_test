import Container from "@mui/material/Container";
import { Routes, Route } from 'react-router-dom';
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAuthMe, selectIsAuth } from "./redux/slices/auth";

import { Header } from "./components";
import { Navigate } from "react-router-dom";
import { Home, FullPost, Registration, AddPost, Login, Tag, Profile } from "./pages";
import Spinner from './components/spinner/Spinner.js'

function App() {
  const dispatch = useDispatch();
  const status = useSelector(state => state.auth.status);
  const isAuth = useSelector(selectIsAuth);

  useEffect(() => {
    dispatch(fetchAuthMe())
  }, [dispatch])
  return (
    <>
      <Header />
      <Container maxWidth="lg">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts/:id" element={<FullPost />} />
          <Route path="/posts/:id/edit" element={<AddPost />} />
          <Route path="/add-post" element={<AddPost />} />
          <Route path="/tags/:name" element={<Tag />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registration />} />
          <Route
            path="/profile"
            element={
              status === 'loading' ?
                <Spinner />
                : isAuth
                  ? <Profile />
                  : <Navigate to="/login" replace />
            }
          />
        </Routes>
        {/* <Home />
        <FullPost />
        <AddPost />
        <Login />
        <Registration /> */}
      </Container>
    </>
  );
}

export default App;
