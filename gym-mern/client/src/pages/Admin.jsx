import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation, Routes, Route, Link } from 'react-router-dom';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Table, 
  Badge, 
  Button, 
  Nav, 
  Spinner,
  Alert,
  Modal,
  Form
} from 'react-bootstrap';
import { 
  PeopleFill, 
  CalendarCheck, 
  CreditCard, 
  BarChartLine, 
  PersonPlus, 
  PlusCircle,
  PencilSquare,
  Trash,
  Gear,
  PersonLinesFill,
  ClockHistory,
  ListCheck
} from 'react-bootstrap-icons';
import { useAuth } from '../auth/AuthContext.jsx';
import { api as makeApi } from '../lib/api.js';

// Dashboard Home Component
function DashboardHome({ stats }) {
  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Members</h6>
                  <h3 className="mb-0">{stats.totalMembers || 0}</h3>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <PeopleFill className="text-primary" size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Active Memberships</h6>
                  <h3 className="mb-0">{stats.activeMemberships || 0}</h3>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <CreditCard className="text-success" size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Today's Check-ins</h6>
                  <h3 className="mb-0">{stats.todayCheckins || 0}</h3>
                </div>
                <div className="bg-info bg-opacity-10 p-3 rounded">
                  <CalendarCheck className="text-info" size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Monthly Revenue</h6>
                  <h3 className="mb-0">${stats.monthlyRevenue?.toLocaleString() || '0'}</h3>
                </div>
                <div className="bg-warning bg-opacity-10 p-3 rounded">
                  <BarChartLine className="text-warning" size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Recent Activity */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Header className="bg-white border-0">
          <h5 className="mb-0">Recent Activity</h5>
        </Card.Header>
        <Card.Body>
          <Table hover responsive>
            <thead>
              <tr>
                <th>Member</th>
                <th>Activity</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivities?.map((activity, index) => (
                <tr key={index}>
                  <td>{activity.memberName}</td>
                  <td>{activity.activity}</td>
                  <td>{new Date(activity.timestamp).toLocaleString()}</td>
                  <td>
                    <Badge bg={activity.status === 'success' ? 'success' : 'secondary'}>
                      {activity.status}
                    </Badge>
                  </td>
                </tr>
              )) || (
                <tr>
                  <td colSpan="4" className="text-center">No recent activities</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
      
      {/* Quick Actions */}
      <h5 className="mb-3">Quick Actions</h5>
      <Row className="g-3 mb-4">
        <Col md={3} sm={6}>
          <Button variant="outline-primary" className="w-100 h-100 py-3" as={Link} to="/admin/members/new">
            <PersonPlus size={20} className="me-2" />
            Add New Member
          </Button>
        </Col>
        <Col md={3} sm={6}>
          <Button variant="outline-success" className="w-100 h-100 py-3">
            <PlusCircle size={20} className="me-2" />
            Create Class
          </Button>
        </Col>
        <Col md={3} sm={6}>
          <Button variant="outline-info" className="w-100 h-100 py-3">
            <ClockHistory size={20} className="me-2" />
            View Attendance
          </Button>
        </Col>
        <Col md={3} sm={6}>
          <Button variant="outline-secondary" className="w-100 h-100 py-3">
            <Gear size={20} className="me-2" />
            Settings
          </Button>
        </Col>
      </Row>
    </div>
  );
}

// Members Management Component
function MembersManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    membershipType: 'standard',
    status: 'active'
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const api = useMemo(() => makeApi(), []);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      setLoading(true);
      // Replace with actual API call
      // const data = await api.getMembers();
      // setMembers(data);
      
      // Mock data for demonstration
      setTimeout(() => {
        setMembers([
          { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890', membershipType: 'premium', status: 'active', joinDate: '2023-01-15' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '123-456-7891', membershipType: 'standard', status: 'inactive', joinDate: '2023-02-20' },
          { id: 3, name: 'Mike Johnson', email: 'mike@example.com', phone: '123-456-7892', membershipType: 'premium', status: 'active', joinDate: '2023-03-10' },
        ]);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error loading members:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Add validation here
    
    try {
      // Replace with actual API call
      // if (selectedMember) {
      //   await api.updateMember(selectedMember.id, formData);
      //   setSuccess('Member updated successfully');
      // } else {
      //   await api.addMember(formData);
      //   setSuccess('Member added successfully');
      // }
      
      // For demo purposes
      setSuccess(selectedMember ? 'Member updated successfully' : 'Member added successfully');
      setShowModal(false);
      loadMembers();
    } catch (error) {
      console.error('Error saving member:', error);
      setErrors({ submit: error.message });
    }
  };

  const handleEdit = (member) => {
    setSelectedMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      membershipType: member.membershipType,
      status: member.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      try {
        // Replace with actual API call
        // await api.deleteMember(id);
        setSuccess('Member deleted successfully');
        loadMembers();
      } catch (error) {
        console.error('Error deleting member:', error);
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Members Management</h2>
        <Button variant="primary" onClick={() => {
          setSelectedMember(null);
          setFormData({
            name: '',
            email: '',
            phone: '',
            membershipType: 'standard',
            status: 'active'
          });
          setShowModal(true);
        }}>
          <PersonPlus className="me-2" />
          Add Member
        </Button>
      </div>

      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}
      
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Membership</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.length > 0 ? (
                  members.map(member => (
                    <tr key={member.id}>
                      <td>{member.name}</td>
                      <td>{member.email}</td>
                      <td>{member.phone}</td>
                      <td>
                        <Badge bg={member.membershipType === 'premium' ? 'primary' : 'secondary'}>
                          {member.membershipType}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={member.status === 'active' ? 'success' : 'secondary'}>
                          {member.status}
                        </Badge>
                      </td>
                      <td>{new Date(member.joinDate).toLocaleDateString()}</td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleEdit(member)}
                        >
                          <PencilSquare size={16} />
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDelete(member.id)}
                        >
                          <Trash size={16} />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-4">No members found</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Add/Edit Member Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedMember ? 'Edit Member' : 'Add New Member'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {errors.submit && <Alert variant="danger">{errors.submit}</Alert>}
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="name" 
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control 
                    type="email" 
                    name="email" 
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control 
                    type="tel" 
                    name="phone" 
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Membership Type</Form.Label>
                  <Form.Select 
                    name="membershipType" 
                    value={formData.membershipType}
                    onChange={handleInputChange}
                  >
                    <option value="standard">Standard</option>
                    <option value="premium">Premium</option>
                    <option value="vip">VIP</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select 
                    name="status" 
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {selectedMember ? 'Update Member' : 'Add Member'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

// Main Admin Component
export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMemberships: 0,
    todayCheckins: 0,
    monthlyRevenue: 0,
    recentActivities: []
  });

  useEffect(() => {
    // Load dashboard stats
    const loadStats = async () => {
      try {
        // Replace with actual API call
        // const data = await api.getDashboardStats();
        // setStats(data);
        
        // Mock data for demonstration
        setTimeout(() => {
          setStats({
            totalMembers: 142,
            activeMemberships: 128,
            todayCheckins: 47,
            monthlyRevenue: 12500,
            recentActivities: [
              { memberName: 'John Doe', activity: 'Checked in', timestamp: new Date().toISOString(), status: 'success' },
              { memberName: 'Jane Smith', activity: 'Membership renewed', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), status: 'success' },
              { memberName: 'Mike Johnson', activity: 'Class booked', timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), status: 'success' },
              { memberName: 'Sarah Williams', activity: 'Payment failed', timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), status: 'failed' },
              { memberName: 'David Brown', activity: 'Checked out', timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), status: 'success' },
            ]
          });
          setLoading(false);
        }, 800);
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Set active tab based on current route
  const activeKey = location.pathname === '/admin' ? 'dashboard' : 
                   location.pathname.includes('/admin/members') ? 'members' : '';

  return (
    <Container fluid className="px-0">
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <Container>
          <Link className="navbar-brand" to="/admin">Gym Management</Link>
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link 
                  className={`nav-link ${activeKey === 'dashboard' ? 'active' : ''}`} 
                  to="/admin"
                >
                  Dashboard
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link ${activeKey === 'members' ? 'active' : ''}`} 
                  to="/admin/members"
                >
                  Members
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="#">Classes</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="#">Trainers</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="#">Payments</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="#">Reports</Link>
              </li>
            </ul>
            <div className="d-flex align-items-center">
              <div className="text-white me-3">
                <PersonLinesFill className="me-2" />
                {user?.name || 'Admin'}
              </div>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </Container>
      </nav>

      <Container fluid className="py-4">
        <Row>
          {/* Sidebar */}
          <Col md={3} lg={2} className="d-none d-md-block">
            <Card className="border-0 shadow-sm mb-4">
              <Card.Body className="p-0">
                <Nav variant="pills" className="flex-column">
                  <Nav.Item>
                    <Nav.Link 
                      as={Link} 
                      to="/admin" 
                      active={activeKey === 'dashboard'}
                      className="d-flex align-items-center"
                    >
                      <BarChartLine className="me-2" size={18} />
                      Dashboard
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link 
                      as={Link} 
                      to="/admin/members" 
                      active={activeKey === 'members'}
                      className="d-flex align-items-center"
                    >
                      <PeopleFill className="me-2" size={18} />
                      Members
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link href="#" className="d-flex align-items-center">
                      <CalendarCheck className="me-2" size={18} />
                      Classes
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link href="#" className="d-flex align-items-center">
                      <PersonPlus className="me-2" size={18} />
                      Trainers
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link href="#" className="d-flex align-items-center">
                      <CreditCard className="me-2" size={18} />
                      Payments
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link href="#" className="d-flex align-items-center">
                      <ListCheck className="me-2" size={18} />
                      Attendance
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link href="#" className="d-flex align-items-center">
                      <Gear className="me-2" size={18} />
                      Settings
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Body>
            </Card>
            
            {/* Quick Stats */}
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <h6 className="text-uppercase text-muted small mb-3">Quick Stats</h6>
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted small">Membership Renewals</span>
                    <span className="fw-bold small">12</span>
                  </div>
                  <div className="progress" style={{ height: '5px' }}>
                    <div 
                      className="progress-bar bg-warning" 
                      role="progressbar" 
                      style={{ width: '60%' }}
                    ></div>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted small">Class Capacity</span>
                    <span className="fw-bold small">85%</span>
                  </div>
                  <div className="progress" style={{ height: '5px' }}>
                    <div 
                      className="progress-bar bg-success" 
                      role="progressbar" 
                      style={{ width: '85%' }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted small">Monthly Goal</span>
                    <span className="fw-bold small">$12,500/$15,000</span>
                  </div>
                  <div className="progress" style={{ height: '5px' }}>
                    <div 
                      className="progress-bar bg-primary" 
                      role="progressbar" 
                      style={{ width: '83%' }}
                    ></div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          {/* Main Content */}
          <Col md={9} lg={10}>
            {loading ? (
              <div className="text-center my-5">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
              </div>
            ) : (
              <Routes>
                <Route path="/" element={<DashboardHome stats={stats} />} />
                <Route path="/members/*" element={<MembersManagement />} />
                {/* Add more routes for other sections */}
              </Routes>
            )}
          </Col>
        </Row>
      </Container>
    </Container>
  );
}
