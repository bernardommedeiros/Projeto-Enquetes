import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import type IEnquete from "@/interfaces/IEnquete";
import { useAuth } from "@/context/AuthContext";
import Chat from "@/components/Chat";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"; 

const apiUrl = import.meta.env.VITE_API_URL
const wsUrl = import.meta.env.VITE_WS_URL

interface Props {
  enquete: IEnquete;
  votes: any;
  usuario: { username: string }; 
  onClose: () => void;
  onVote: (updatedVotes: any[]) => void;
}

export default function EnqueteDetail({
  enquete,
  votes,
  onVote,
  usuario
}: Props) {
  const { token } = useAuth();
  const [hasVoted, setHasVoted] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [alertType, setAlertType] = useState<"success" | "warning">("success");

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const votedEnquetes = JSON.parse(
      localStorage.getItem("votedEnquetes") || "[]"
    );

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
  
  useEffect(() => {
  if (!usuario || !usuario.username) return;

  const ws = new WebSocket(
    `${wsUrl}?enquete=${enquete.id}&user=${usuario.username}`
  );

  wsRef.current = ws;

  ws.onmessage = async (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "vote_update" && data.enqueteId == enquete.id) {
      const resVotes = await axios.get(
        `${apiUrl}/votes/by-enquete/${enquete.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      onVote(resVotes.data.votesCountResult.choices);
    }
  };

  return () => {
    ws.close();
  };
}, [enquete.id, usuario?.username]);


  const vote = async (choiceId: number) => {
    if (hasVoted) return;

    try {
      await axios.get(
        `${apiUrl}/votes/${choiceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const votedEnquetes = JSON.parse(
        localStorage.getItem("votedEnquetes") || "[]"
      );
      localStorage.setItem(
        "votedEnquetes",
        JSON.stringify([...votedEnquetes, enquete.id])
      );

      setHasVoted(true);
      setAlertMessage("Voto computado.");
      setAlertType("success");
    } catch (err) {
      console.error(err);
      setAlertMessage("Ocorreu um erro ao registrar seu voto.");
      setAlertType("warning");
    }
  };

  if (!votes) return null;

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
        <p className="text-xs text-gray-400">
          Fim: {enquete.end_date}
        </p>

        <ul className="mt-4 space-y-2">
          {votes.VotePercent.map((v) => (
            <li
              key={v.choice.id}
              className="flex items-center justify-between"
            >
              <span>{v.choice.title}</span>
              <span>{v.percent}</span>

              <Button
                className="ml-4 cursor-pointer"
                onClick={() => vote(Number(v.choice.id))}
                disabled={hasVoted}
              >
                Votar
              </Button>
            </li>
          ))}
        </ul>

        {usuario?.username && (
  <Chat 
    enqueteId={Number(enquete.id)} 
    username={usuario.username} 
  />
)}
      </div>
    </>
  );
}