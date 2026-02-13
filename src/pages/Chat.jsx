import { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase/client';

export default function Chat() {
    const { users, messages, sendMessage } = useData();
    const { user } = useAuth();

    const [selectedUser, setSelectedUser] = useState(null);
    const [msgText, setMsgText] = useState('');

    // WebRTC State
    const [isInCall, setIsInCall] = useState(false);
    const [incomingCall, setIncomingCall] = useState(null);
    const [localStream, setLocalStream] = useState(null);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnection = useRef(null);
    const signalingChannel = useRef(null);

    // Derived State
    const myId = user?.id;
    const conversation = selectedUser ? messages.filter(m =>
        (m.sender_id === myId && m.receiver_id === selectedUser.id) ||
        (m.sender_id === selectedUser.id && m.receiver_id === myId)
    ) : [];

    // --- WebRTC Setup ---
    useEffect(() => {
        if (!myId) return;

        // Subscribe to Signaling Channel (Broadcast)
        signalingChannel.current = supabase.channel(`signaling:${myId}`);

        signalingChannel.current
            .on('broadcast', { event: 'offer' }, ({ payload }) => handleReceiveOffer(payload))
            .on('broadcast', { event: 'answer' }, ({ payload }) => handleReceiveAnswer(payload))
            .on('broadcast', { event: 'candidate' }, ({ payload }) => handleReceiveCandidate(payload))
            .subscribe();

        return () => {
            supabase.removeChannel(signalingChannel.current);
            cleanupCall();
        };
    }, [myId]);

    const cleanupCall = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        if (peerConnection.current) {
            peerConnection.current.close();
            peerConnection.current = null;
        }
        setIsInCall(false);
        setIncomingCall(null);
    };

    const startCall = async () => {
        setIsInCall(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setLocalStream(stream);
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;

            // Create PeerConnection
            peerConnection.current = createPeerConnection();
            stream.getTracks().forEach(track => peerConnection.current.addTrack(track, stream));

            // Create Offer
            const offer = await peerConnection.current.createOffer();
            await peerConnection.current.setLocalDescription(offer);

            // Signal Offer
            supabase.channel(`signaling:${selectedUser.id}`).send({
                type: 'broadcast',
                event: 'offer',
                payload: { offer, callerId: myId }
            });

        } catch (err) {
            console.error("Error starting call:", err);
            cleanupCall();
        }
    };

    const handleReceiveOffer = async ({ offer, callerId }) => {
        setIncomingCall({ callerId, offer });
    };

    const acceptCall = async () => {
        setIsInCall(true);
        const { offer, callerId } = incomingCall;

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setLocalStream(stream);
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;

            peerConnection.current = createPeerConnection(callerId); // Pass remote ID for candidate target
            stream.getTracks().forEach(track => peerConnection.current.addTrack(track, stream));

            await peerConnection.current.setRemoteDescription(new RTCSessionDescription(offer));

            const answer = await peerConnection.current.createAnswer();
            await peerConnection.current.setLocalDescription(answer);

            // Signal Answer
            supabase.channel(`signaling:${callerId}`).send({
                type: 'broadcast',
                event: 'answer',
                payload: { answer, answererId: myId }
            });

            setIncomingCall(null); // Call Accepted

        } catch (err) {
            console.error("Error accepting call:", err);
            cleanupCall();
        }
    };

    const handleReceiveAnswer = async ({ answer }) => {
        if (peerConnection.current) {
            await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answer));
        }
    };

    const handleReceiveCandidate = async ({ candidate }) => {
        if (peerConnection.current) {
            await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
    };

    const createPeerConnection = (targetInfoId) => {
        const pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ]
        });

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                const targetId = selectedUser?.id || targetInfoId || incomingCall?.callerId;
                if (targetId) {
                    supabase.channel(`signaling:${targetId}`).send({
                        type: 'broadcast',
                        event: 'candidate',
                        payload: { candidate: event.candidate }
                    });
                }
            }
        };

        pc.ontrack = (event) => {
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = event.streams[0];
            }
        };

        return pc;
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!msgText.trim()) return;
        await sendMessage(msgText, selectedUser.id);
        setMsgText('');
    };

    // Auto-scroll to bottom
    const messagesEndRef = useRef(null);
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    return (
        <div className="flex h-[calc(100vh-6rem)] bg-white rounded-lg shadow overflow-hidden">
            {/* Sidebar List */}
            <div className="w-1/4 border-r bg-gray-50 flex flex-col">
                <div className="p-4 border-b bg-white font-bold text-gray-700">Compañeros</div>
                <div className="overflow-y-auto flex-1">
                    {users.filter(u => u.id !== myId).map(u => (
                        <div
                            key={u.id}
                            onClick={() => setSelectedUser(u)}
                            className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-blue-50 transition-colors ${selectedUser?.id === u.id ? 'bg-blue-100 border-r-4 border-blue-500' : ''}`}
                        >
                            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                                {u.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                                <div className="font-bold text-sm text-gray-800">{u.name}</div>
                                <div className="text-xs text-gray-500">{u.role}</div>
                            </div>
                            <div className="ml-auto w-2 h-2 rounded-full bg-green-500"></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative">
                {selectedUser ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b flex justify-between items-center bg-white shadow-sm z-10">
                            <h2 className="font-bold text-lg">{selectedUser.name}</h2>
                            <button className="btn btn-primary btn-sm flex items-center gap-2" onClick={startCall}>
                                📹 Video Llamada
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                            {conversation.length === 0 && (
                                <p className="text-center text-gray-400 mt-10">Inicia la conversación...</p>
                            )}
                            {conversation.map(m => {
                                const isMe = m.sender_id === myId;
                                return (
                                    <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] p-3 rounded-lg shadow-sm ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'}`}>
                                            <p className="whitespace-pre-wrap">{m.content}</p>
                                            <div className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                                                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-2">
                            <input
                                className="input flex-1"
                                placeholder="Escribe un mensaje..."
                                value={msgText}
                                onChange={e => setMsgText(e.target.value)}
                            />
                            <button type="submit" className="btn btn-primary">Enviar</button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center flex-col text-gray-400">
                        <div className="text-6xl mb-4">💬</div>
                        <p>Selecciona un compañero para chatear</p>
                    </div>
                )}

                {/* Incoming Call Modal */}
                {incomingCall && !isInCall && (
                    <div className="absolute inset-x-0 top-4 flex justify-center z-50 animate-bounce-in">
                        <div className="bg-white p-4 rounded-lg shadow-xl border border-blue-200 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center animate-pulse">
                                📞
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">Llamada Entrante</h3>
                                <p className="text-sm text-gray-500">Alguien te está llamando...</p>
                            </div>
                            <div className="flex gap-2 ml-4">
                                <button className="btn btn-success btn-sm" onClick={acceptCall}>Contestar</button>
                                <button className="btn btn-error btn-sm" onClick={() => setIncomingCall(null)}>Rechazar</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Video Call Overlay */}
                {isInCall && (
                    <div className="absolute inset-0 bg-black bg-opacity-90 z-50 flex flex-col">
                        <div className="relative flex-1 flex items-center justify-center p-4">
                            {/* Remote Video */}
                            <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="w-full h-full object-contain rounded-lg"
                            ></video>

                            {/* Local Video (PIP) */}
                            <div className="absolute bottom-4 right-4 w-48 h-36 bg-gray-900 rounded-lg border-2 border-white shadow-lg overflow-hidden">
                                <video
                                    ref={localVideoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover"
                                ></video>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="bg-gray-900 p-4 flex justify-center gap-4">
                            <button className="btn btn-error rounded-full w-12 h-12 flex items-center justify-center" onClick={cleanupCall} title="Colgar">
                                ❌
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
