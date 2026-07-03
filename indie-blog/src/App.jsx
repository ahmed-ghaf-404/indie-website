import "./App.css";
import CalendarWidget from "./home/CalendarWidget";
import TodoCard from "./home/TodoCard";
import JournalCard from "./home/JournalCard";
import WelcomeMessage from "./home/WelcomeMessage";
import Navbar from "./home/Navbar";
import { Route, Routes } from "react-router-dom";
import Blog from "./pages/blog/Blog";
import About from "./pages/About";

function App() {
  return (
    <div className="background">
      <div className="container">
        
        <div className="header">
          <div className="navi-bar">
            <Navbar/>
          </div>
        </div>

        <div className="left">
          <div className="panel-content-left">
            <CalendarWidget/>
          </div>
        </div>

        <div className="main">
          <div className="panel-content-main">
             <Routes>
                <Route path="/" element={<WelcomeMessage/>}/>
                <Route path="/blog" element={<Blog/>}/>
                <Route path="/about" element={<About/>}/>
              </Routes>
          </div>
        </div>


        <div className="right">
          <div className="panel-content-right">

            <JournalCard
              author="Choco"
              time="999 years ago"
              text="Ai wa ne"
            />

            <TodoCard
              items={[
                "Build cool site",
                "Play tasty lick",
                "Sacrifice my Queen"
              ]}
            />

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
