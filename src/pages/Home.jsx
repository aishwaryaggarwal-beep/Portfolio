import { ConnectionProvider, useConnection, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletDisconnectButton, WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import { useWallet } from "@solana/wallet-adapter-react"
import { useEffect, useState } from "react"
import { ed25519 } from "@noble/curves/ed25519.js"
import "@solana/wallet-adapter-react-ui/styles.css"
function Home() {
  const endpoint = "https://mainnet.helius-rpc.com/?api-key=5ea6d0f9-910b-48b4-92b3-d6e649e281fc";
     
  return (
    <>
      <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={[]} autoConnect>
                <WalletModalProvider>
                   <TopBar />
                    <Portfolio />
                    <SignMessage />
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    </>
  )
}
function TopBar(){
    const {publicKey} = useWallet();
    return (
        <div className="topbar">
            <h1>Solana Wallet Adapter Example</h1>
            {!publicKey && <WalletMultiButton />}
            {publicKey && <WalletDisconnectButton />}
        </div>
    )
}
function Portfolio(){
    const {publicKey} = useWallet();
    const {connection} = useConnection();
    const [balance, setBalance] = useState(null);
    useEffect(() => {
      if(publicKey){
        connection.getBalance(publicKey).then((balance) => {
          setBalance(balance / 1e9); // Convert lamports to SOL
        }); 
      }
    }, [publicKey]);

    return (
        <div className="portfolio">
            {publicKey ? (
                <p>Connected wallet: {publicKey.toString()}</p>
            ) : (
                <p>Please connect your wallet to view your portfolio.</p>
            )}

            {balance !== null && <p>Balance: {balance} SOL</p>}
          
        </div>
        
    )
}

function SignMessage(){
  const {publicKey,signMessage} = useWallet();
  async function onClick(){
    if(!publicKey) return;
    const message = document.getElementById("message").value;
    const encodedMessage = new TextEncoder().encode(message);
    const signature = await signMessage(encodedMessage);
    if(!ed25519.verify(signature, encodedMessage, publicKey.toBytes())){
      console.error("Signature verification failed");
    }else{
      console.log("Signature verified successfully");
    }
    alert("Message signed and verified successfully!");

}
   return(
        <div>
              <input id="message" type="text" />
              <button onClick={onClick}>Sign Message</button>
        </div>
   )
}

function Send(){
  const {publicKey,sendTransaction} = useWallet();
  const {connection} = useConnection();
  async function onClick(){
    if(!publicKey) return;
    const walletAddress = document.getElementById("wallet").value;
    const amount = parseFloat(document.getElementById("amount").value);
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: publicKey,
        toPubkey: new PublicKey(walletAddress),
        lamports: amount * 1e9, // Convert SOL to lamports
      })
    );
  return(
    <div>
       <input type="number" id="wallet"  placeholder="enter walet address"/>
       <input type="number" id="amount" placeholder="enter amount" />
       <button onClick={onClick}>Send</button>
    </div>
  )
}}


export default Home
