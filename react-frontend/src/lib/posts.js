import { createContext, useContext } from "react";
export const ContentContext = createContext({
  posts: [],
  content: null,
  loading: true,
  error: "",
});
export function useContent() {
  return useContext(ContentContext);
}
