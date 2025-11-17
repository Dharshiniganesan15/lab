import React, { useEffect, useState } from 'react';

export default function UserDashboard({ token }) {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [proposal, setProposal] = useState({ job: '', content: '' });
  const [error, setError] = useState(null);
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    fetch('/api/jobs').then(r => r.json()).then(setJobs);
  }, []);

  async function handlePostJob(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to post job');
      setJobs(j => [...j, await res.json()]);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSubmitProposal(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(proposal),
      });
      if (!res.ok) throw new Error('Failed to submit proposal');
      alert('Proposal submitted!');
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadProposals(jobId) {
    const res = await fetch(`/api/proposals/job/${jobId}`);
    setProposals(await res.json());
  }

  return (
    <div>
      <h2>User Dashboard</h2>
      <form onSubmit={handlePostJob}>
        <input placeholder="Title" onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        <input placeholder="Description" onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        <button type="submit">Post Job</button>
      </form>
      <form onSubmit={handleSubmitProposal}>
        <select onChange={e => setProposal(p => ({ ...p, job: e.target.value }))}>
          <option value="">Select Job</option>
          {jobs.map(job => <option key={job._id} value={job._id}>{job.title}</option>)}
        </select>
        <input placeholder="Proposal" onChange={e => setProposal(p => ({ ...p, content: e.target.value }))} />
        <button type="submit">Submit Proposal</button>
      </form>
      {error && <div>{error}</div>}
      <h3>Jobs</h3>
      <ul>{jobs.map(job => <li key={job._id}>{job.title} <button onClick={() => loadProposals(job._id)}>View Proposals</button></li>)}</ul>
      <h3>Proposals</h3>
      <ul>{proposals.map(p => <li key={p._id}>{p.content} (by {p.user?.name})</li>)}</ul>
    </div>
  );
}
