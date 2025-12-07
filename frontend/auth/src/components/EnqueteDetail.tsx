/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import type IEnquete from "@/interfaces/IEnquete";
import { useAuth } from "@/context/AuthContext";
<<<<<<< HEAD
import Chat from "@/components/Chat";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"; 

interface Props {
  enquete: IEnquete;
  votes: any[];
  usuario: { username: string }; 
  onClose: () => void;
  onVote: (updatedVotes: any[]) => void;
}

export default function EnqueteDetail({ enquete, votes, onClose, onVote, usuario }: Props) {
=======
import type IVote from "@/interfaces/IVote";

interface Props {
  enquete: IEnquete;
  votes: IVote;
  onVote: (updatedVotes: IVote) => void;
}

export default function EnqueteDetail({ enquete, votes, onVote }: Props) {
>>>>>>> main
  const { token } = useAuth();
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
<<<<<<< HEAD
    const votedEnquetes = JSON.parse(localStorage.getItem("votedEnquetes") || "[]");

    const jaVotou = votedEnquetes.includes(enquete.id);

    setHasVoted(jaVotou);

    if (jaVotou) {
      setAlertMessage("Você já votou nesta enquete.");
      setAlertType("warning");
    } else {
      setAlertMessage(null);
    }
  }, [enquete.id]); 

  useEffect(() => {
    if (!alertMessage) return;
    const timer = setTimeout(() => setAlertMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [alertMessage]);


  const vote = async (choiceId: number) => {
    if (hasVoted) return;
    try {
      await axios.get(
        `http://192.168.15.116:3333/votes/${choiceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
=======
    const votedEnquetes = JSON.parse(
      localStorage.getItem("votedEnquetes") || "[]"
    );
    if (votedEnquetes.includes(enquete.id)) {
      setHasVoted(true);
    }
  }, [enquete.id]);

  const handleVote = async (choiceId: string) => {
    if (hasVoted) return;
    try {
      await axios.get(`http://localhost:3333/votes/${choiceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
>>>>>>> main
      const resVotes = await axios.get(
        `http://192.168.15.116:3333/votes/by-enquete/${enquete.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      onVote(resVotes.data.votesCountResult.choices);

      const votedEnquetes = JSON.parse(
        localStorage.getItem("votedEnquetes") || "[]"
      );
      localStorage.setItem(
        "votedEnquetes",
        JSON.stringify([...votedEnquetes, enquete.id])
      );

      setHasVoted(true);
<<<<<<< HEAD
      setAlertMessage("Voto computado.");
      setAlertType("success");
=======
>>>>>>> main
    } catch (err) {
      console.error(err);
    }
  };

  console.log(votes);

  if (!votes) return <div>Carregando votos...</div>;

  return (
    <>
    {alertMessage && (
    <Alert
      variant={alertType === "warning" ? "destructive" : "default"}
      className="mb-4"
    >
      <AlertTitle>
        {alertType === "warning" ? "Atenção!" : "Sucesso!"}
      </AlertTitle>
      <AlertDescription>{alertMessage}</AlertDescription>
    </Alert>
  )}
    <div className="p-6 border rounded bg-white">
      <p className="text-xs text-gray-400">Fim: {enquete.end_date}</p>

      <ul className="mt-4 space-y-2">
        {votes.VotePercent.map((v) => (
          <li key={v.choice.id} className="flex items-center justify-between">
            <span>{v.choice.title}</span>
            <span>{v.percent}</span>
<<<<<<< HEAD
            <Button className="ml-4 cursor-pointer" onClick={() => vote(Number(v.choice.id))}>
              Votar 
=======
            <Button className="ml-4" onClick={() => handleVote(v.choice.id)}>
              Votar
>>>>>>> main
            </Button>
          </li>
        ))}
      </ul>

      <Chat enqueteId={Number(enquete.id)} />
    </div>
    </>
  );
}
