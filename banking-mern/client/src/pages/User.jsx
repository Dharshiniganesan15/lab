import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5004'
function headers(){ const t=localStorage.getItem('bnk_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }

export default function UserPage(){
  const [balance, setBalance] = useState(0)
  const [amount, setAmount] = useState('')
  const [txns, setTxns] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [ar, tr] = await Promise.all([
        fetch(API+'/api/account', { headers: headers() }),
        fetch(API+'/api/transactions/me', { headers: headers() })
      ])
      if(!ar.ok) throw new Error(await ar.text())
      if(!tr.ok) throw new Error(await tr.text())
      const a = await ar.json(); setBalance(a.balance||0)
      setTxns(await tr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function doDeposit(){
    const r = await fetch(API+'/api/account/deposit', { method:'POST', headers: headers(), body: JSON.stringify({ amount: Number(amount) }) })
    if(!r.ok){ alert(await r.text()); return }
    setAmount(''); load()
  }
  async function doWithdraw(){
    const r = await fetch(API+'/api/account/withdraw', { method:'POST', headers: headers(), body: JSON.stringify({ amount: Number(amount) }) })
    if(!r.ok){ alert(await r.text()); return }
    setAmount(''); load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>My Account</h1>
      {error && <div style={{color:'red'}}>{error}</div>}
      <div>Balance: {balance}</div>
      <div style={{marginTop:8}}>
        <input type="number" placeholder="amount" value={amount} onChange={e=>setAmount(e.target.value)} />
        <button onClick={doDeposit} style={{marginLeft:8}}>Deposit</button>
        <button onClick={doWithdraw} style={{marginLeft:8}}>Withdraw</button>
      </div>
      <h2>My Transactions</h2>
      <div>
        {txns.map(t=> (
          <div key={t._id}>
            {new Date(t.createdAt).toISOString()} — {t.type} — {t.amount} — {t.status}
          </div>
        ))}
      </div>
    </div>
  )
}
