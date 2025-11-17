import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Badge, 
  Button, 
  ListGroup, 
  ProgressBar, 
  Tab, 
  Tabs,
  Spinner,
  Alert
} from 'react-bootstrap';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  ClockHistory, 
  Award, 
  Fire, 
  Heart, 
  Person, 
  Gear, 
  Bell,
  Trophy,
  ClockFill,
  PeopleFill,
  CalendarCheckFill,
  GraphUp
} from 'react-bootstrap-icons';
import { useAuth } from '../auth/AuthContext';
import { api as makeApi } from '../lib/api';

// Mock data - replace with API calls in a real application
const mockWorkoutPlan = {
  name: 'Strength & Conditioning',
  progress: 65,
  nextWorkout: '2023-11-10T18:00:00',
  exercises: [
    { id: 1, name: 'Bench Press', sets: 4, reps: '8-10', completed: true },
    { id: 2, name: 'Squats', sets: 4, reps: '8-10', completed: true },
    { id: 3, name: 'Deadlifts', sets: 3, reps: '6-8', completed: true },
    { id: 4, name: 'Pull-ups', sets: 3, reps: '8-10', completed: false },
    { id: 5, name: 'Shoulder Press', sets: 3, reps: '10-12', completed: false },
  ]
};

const mockUpcomingClasses = [
  { id: 1, name: 'HIIT Training', time: '2023-11-10T18:00:00', duration: '45 min', trainer: 'Alex Johnson', booked: true },
  { id: 2, name: 'Yoga Flow', time: '2023-11-12T09:00:00', duration: '60 min', trainer: 'Sarah Miller', booked: false },
  { id: 3, name: 'Cycling', time: '2023-11-14T19:30:00', duration: '30 min', trainer: 'Mike Davis', booked: false },
];

const mockMembership = {
  type: 'Premium',
  startDate: '2023-01-15',
  endDate: '2024-01-15',
  status: 'Active',
  remainingDays: 67,
  benefits: ['Unlimited Access', 'All Classes Included', 'Personal Trainer Discount', 'Locker Access']
};

const mockAchievements = [
  { id: 1, name: 'Early Bird', description: 'Work out before 8 AM 10 times', icon: <Clock className="text-warning" />, progress: 60, unlocked: false },
  { id: 2, name: 'Gym Rat', description: 'Visit the gym 30 days in a row', icon: <Award className="text-primary" />, progress: 45, unlocked: false },
  { id: 3, name: 'Strength Master', description: 'Increase your bench press by 20%', icon: <Trophy className="text-success" />, progress: 75, unlocked: false },
  { id: 4, name: 'Marathon Runner', description: 'Run 50 miles in a month', icon: <GraphUp className="text-info" />, progress: 30, unlocked: false },
];

export default function Member() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [workoutPlan, setWorkoutPlan] = useState(mockWorkoutPlan);
  const [upcomingClasses, setUpcomingClasses] = useState(mockUpcomingClasses);
  const [membership, setMembership] = useState(mockMembership);
  const [achievements, setAchievements] = useState(mockAchievements);
  const [showSuccess, setShowSuccess] = useState('');

  // In a real app, you would fetch this data from an API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Replace with actual API calls
        // const [workoutRes, classesRes, membershipRes] = await Promise.all([
        //   api.getWorkoutPlan(),
        //   api.getUpcomingClasses(),
        //   api.getMembership()
        // ]);
        // setWorkoutPlan(workoutRes.data);
        // setUpcomingClasses(classesRes.data);
        // setMembership(membershipRes.data);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleBookClass = (classId) => {
    // In a real app, this would be an API call
    setUpcomingClasses(prevClasses => 
      prevClasses.map(cls => 
        cls.id === classId ? { ...cls, booked: true } : cls
      )
    );
    setShowSuccess('Class booked successfully!');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const handleCancelBooking = (classId) => {
    // In a real app, this would be an API call
    setUpcomingClasses(prevClasses => 
      prevClasses.map(cls => 
        cls.id === classId ? { ...cls, booked: false } : cls
      )
    );
    setShowSuccess('Booking cancelled successfully!');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const calculateDaysLeft = (endDate) => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <Container fluid className="px-0">
      {/* Header */}
      <div className="bg-primary text-white py-4">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <h2 className="mb-0">Welcome back, {user?.name || 'Member'}!</h2>
              <p className="mb-0 text-white-50">Keep up the great work on your fitness journey</p>
            </Col>
            <Col md={6} className="text-md-end mt-3 mt-md-0">
              <Badge bg="light" text="primary" className="me-2 p-2">
                <Person className="me-1" /> {membership.type} Member
              </Badge>
              <Badge bg="light" text="primary" className="p-2">
                <CalendarCheckFill className="me-1" /> {membership.remainingDays} days left
              </Badge>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="py-4">
        {showSuccess && (
          <Alert variant="success" onClose={() => setShowSuccess('')} dismissible className="mb-4">
            {showSuccess}
          </Alert>
        )}

        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="mb-4"
          fill
        >
          <Tab eventKey="dashboard" title="Dashboard">
            <Row className="mt-3">
              {/* Workout Plan */}
              <Col lg={8} className="mb-4">
                <Card className="h-100 border-0 shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Your Workout Plan</h5>
                      <div>
                        <Button variant="outline-primary" size="sm" className="me-2">
                          View All
                        </Button>
                        <Button variant="primary" size="sm">
                          Start Workout
                        </Button>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-muted small">Progress</span>
                        <span className="fw-bold">{workoutPlan.progress}%</span>
                      </div>
                      <ProgressBar now={workoutPlan.progress} style={{ height: '8px' }} />
                    </div>
                    
                    <h6 className="mb-3">Next Workout: {formatDate(workoutPlan.nextWorkout)}</h6>
                    
                    <ListGroup variant="flush">
                      {workoutPlan.exercises.map((exercise) => (
                        <ListGroup.Item key={exercise.id} className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className="mb-0">{exercise.name}</h6>
                            <small className="text-muted">{exercise.sets} sets × {exercise.reps} reps</small>
                          </div>
                          {exercise.completed ? (
                            <Badge bg="success" pill className="p-2">
                              <CheckCircle size={16} />
                            </Badge>
                          ) : (
                            <Button variant="outline-secondary" size="sm">
                              Start
                            </Button>
                          )}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>
              </Col>
              
              {/* Upcoming Classes */}
              <Col lg={4} className="mb-4">
                <Card className="h-100 border-0 shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Upcoming Classes</h5>
                      <Button variant="link" size="sm" className="p-0">
                        View All
                      </Button>
                    </div>
                    
                    <ListGroup variant="flush">
                      {upcomingClasses.map((cls) => (
                        <ListGroup.Item key={cls.id} className="mb-2 border rounded">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className="mb-1">{cls.name}</h6>
                              <p className="mb-1 small text-muted">
                                <Clock size={12} className="me-1" />
                                {formatDate(cls.time)}
                              </p>
                              <p className="mb-2 small text-muted">
                                <PeopleFill size={12} className="me-1" />
                                {cls.trainer}
                              </p>
                            </div>
                            {cls.booked ? (
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => handleCancelBooking(cls.id)}
                              >
                                Cancel
                              </Button>
                            ) : (
                              <Button 
                                variant="primary" 
                                size="sm"
                                onClick={() => handleBookClass(cls.id)}
                              >
                                Book Now
                              </Button>
                            )}
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>
              </Col>
              
              {/* Membership & Stats */}
              <Col md={6} className="mb-4">
                <Card className="h-100 border-0 shadow-sm">
                  <Card.Body>
                    <h5 className="mb-4">Your Membership</h5>
                    <div className="text-center mb-4">
                      <div className="display-4 fw-bold text-primary">{membership.type}</div>
                      <div className="text-muted">Active until {new Date(membership.endDate).toLocaleDateString()}</div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-muted">Membership Progress</span>
                        <span className="fw-bold">{calculateDaysLeft(membership.endDate)} days left</span>
                      </div>
                      <ProgressBar 
                        now={(1 - (calculateDaysLeft(membership.endDate) / 365)) * 100} 
                        style={{ height: '6px' }} 
                      />
                    </div>
                    
                    <h6 className="mb-3">Benefits:</h6>
                    <ListGroup variant="flush" className="mb-3">
                      {membership.benefits.map((benefit, index) => (
                        <ListGroup.Item key={index} className="d-flex align-items-center ps-0">
                          <CheckCircle className="text-success me-2" size={16} />
                          {benefit}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                    
                    <Button variant="outline-primary" className="w-100">
                      Upgrade Membership
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
              
              {/* Achievements */}
              <Col md={6} className="mb-4">
                <Card className="h-100 border-0 shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h5 className="mb-0">Your Achievements</h5>
                      <Button variant="link" size="sm" className="p-0">
                        View All
                      </Button>
                    </div>
                    
                    <div className="row g-3">
                      {achievements.map((achievement) => (
                        <Col key={achievement.id} xs={6}>
                          <Card className="h-100 border-0 shadow-sm">
                            <Card.Body className="text-center">
                              <div className="mb-2">
                                <div className="d-inline-flex align-items-center justify-content-center bg-light rounded-circle" style={{ width: '50px', height: '50px' }}>
                                  {React.cloneElement(achievement.icon, { size: 24 })}
                                </div>
                              </div>
                              <h6 className="mb-1">{achievement.name}</h6>
                              <p className="small text-muted mb-2">{achievement.description}</p>
                              <ProgressBar now={achievement.progress} style={{ height: '4px' }} className="mb-2" />
                              <small className="text-muted">{achievement.progress}% complete</small>
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>
          
          <Tab eventKey="workouts" title="Workouts">
            <div className="mt-4">
              <h4>Your Workout Plans</h4>
              <p className="text-muted">Track and manage your workout routines.</p>
              {/* Add workout plans content here */}
            </div>
          </Tab>
          
          <Tab eventKey="classes" title="Classes">
            <div className="mt-4">
              <h4>Available Classes</h4>
              <p className="text-muted">Book and manage your class schedule.</p>
              {/* Add classes content here */}
            </div>
          </Tab>
          
          <Tab eventKey="progress" title="Progress">
            <div className="mt-4">
              <h4>Your Progress</h4>
              <p className="text-muted">Track your fitness journey and see your improvements.</p>
              {/* Add progress tracking content here */}
            </div>
          </Tab>
        </Tabs>
      </Container>
    </Container>
  );
}
