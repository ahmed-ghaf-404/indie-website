import "./App.css";
import CalendarWidget from "./home/CalendarWidget";
import TodoCard from "./home/TodoCard";
import JournalCard from "./home/JournalCard";
import WelcomeMessage from "./home/WelcomeMessage";

function App() {
  return (
    <div className="background">
      <div className="container">
        
        <div className="header">Home Header</div>


        <div className="left">
          <div className="panel-content-left">
            <CalendarWidget/>
          </div>
        </div>


        <div className="main">
          <div className="panel-content-main">
            <WelcomeMessage/>
          </div>
        </div>


        <div className="right">
          <div className="panel-content-right">

            <JournalCard
              author="Rinara"
              time="2 days ago"
              text="happy to see many people holding flowers today"
            />

            <TodoCard
              items={[
                "digital ita bag",
                "some shrines",
                "stationery collection"
              ]}
            />

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
