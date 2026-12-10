function Dashboard() {
  return (
    <>
      <h3>Tasks Details</h3>
      <hr />
      <div className="dash-container">
        <div className="dash-card">Tasks <hr /> 50</div>
        <div className="dash-card">Pending Tasks <hr /> 30</div>
        <div className="dash-card">Completed Tasks <hr /> 20</div>
      </div>
    </>
  );
}

export default Dashboard;
