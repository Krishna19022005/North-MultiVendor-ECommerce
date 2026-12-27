
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import AppRoutes from "./routes/AppRoutes";
import { fetchCurrentUser } from "./features/auth/authSlice";
import {
  fetchCart,
  resetCart,
} from "./features/cart/cartSlice";

function App() {
  const dispatch = useDispatch();
  const hasCheckedAuth = useRef(false);
  const previousUserId = useRef(null);

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (hasCheckedAuth.current) return;

    hasCheckedAuth.current = true;
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (!isInitialized) return;

    if (isAuthenticated && user?._id) {
      if (previousUserId.current !== user._id) {
        previousUserId.current = user._id;
        dispatch(fetchCart());
      }
    } else {
      previousUserId.current = null;
      dispatch(resetCart());
    }
  }, [dispatch, isInitialized, isAuthenticated, user?._id]);

  return <AppRoutes />;
}

export default App;
