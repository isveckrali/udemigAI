import { useEffect } from "react";
import "./global.css";
import AppNavigation from "./src/navigation";
import { apiCall } from "./src/api/openAI";


export default function App() {

  useEffect(()=>{
   //  apiCall("kedi ile oynayan bir kope olustur")
  },[])

  return <AppNavigation />;
}