
        // Game State
        let balance = 1000;
        let currentGame = '';
        let isPlaying = false;
        let crashMultiplier = 1.00;
        let crashInterval;
        let rouletteChoice = 'red';
        
        // Statistics
        let stats = {
            totalBets: 0,
            totalWins: 0,
            totalWagered: 0,
            totalWinnings: 0
        };

        // History
        let history = [];

        // Initialize
        window.addEventListener('load', () => {
            createBackgroundParticles();
            updateStats();
        });

        function createBackgroundParticles() {
            const container = document.getElementById('bgAnimation');
            for (let i = 0; i < 30; i++) {
                const particle = document.createElement('div');
                particle.className = 'bg-particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.animationDelay = Math.random() * 15 + 's';
                container.appendChild(particle);
            }
        }

        function selectGame(game) {
            currentGame = game;
            document.getElementById('gamesSection').style.display = 'none';
            document.getElementById('bettingInterface').classList.add('active');
            document.getElementById('resultMessage').style.display = 'none';
            
            const gameDisplay = document.getElementById('gameDisplay');
            const rouletteChoice = document.getElementById('rouletteChoice');
            
            // Reset display
            rouletteChoice.style.display = 'none';
            
            switch(game) {
                case 'slots':
                    document.getElementById('currentGameTitle').textContent = '🎰 Slot Machine';
                    gameDisplay.innerHTML = `
                        <div class="slot-machine">
                            <div class="slot-reel" id="reel1">🍒</div>
                            <div class="slot-reel" id="reel2">🍋</div>
                            <div class="slot-reel" id="reel3">🍊</div>
                        </div>
                    `;
                    break;
                case 'roulette':
                    document.getElementById('currentGameTitle').textContent = '🎡 Roulette';
                    rouletteChoice.style.display = 'block';
                    gameDisplay.innerHTML = `
                        <div class="roulette-wheel" id="rouletteWheel">
                            <div class="roulette-ball"></div>
                        </div>
                        <p style="margin-top: 2rem; font-size: 1.2rem; color: var(--text-secondary);">Selected: <span id="selectedColor" style="color: var(--error);">🔴 Red</span></p>
                    `;
                    break;
                case 'dice':
                    document.getElementById('currentGameTitle').textContent = '🎲 Dice Roll';
                    gameDisplay.innerHTML = `
                        <div class="dice-container">
                            <div class="dice" id="dice1">?</div>
                            <div class="dice" id="dice2">?</div>
                        </div>
                        <p style="margin-top: 2rem; font-size: 1.2rem; color: var(--text-secondary);">Roll higher than 7 to win!</p>
                    `;
                    break;
                case 'crash':
                    document.getElementById('currentGameTitle').textContent = '🚀 Crash Game';
                    gameDisplay.innerHTML = `
                        <div class="crash-game">
                            <div class="crash-multiplier" id="crashMultiplier">1.00x</div>
                            <p style="color: var(--text-secondary); font-size: 1.2rem;">Cash out before it crashes!</p>
                        </div>
                    `;
                    break;
            }
        }

        function backToGames() {
            document.getElementById('gamesSection').style.display = 'block';
            document.getElementById('bettingInterface').classList.remove('active');
            if (crashInterval) clearInterval(crashInterval);
            isPlaying = false;
        }

        function setBetAmount(amount) {
            document.getElementById('betAmount').value = amount;
        }

        function setRouletteChoice(choice) {
            rouletteChoice = choice;
            const colorText = choice === 'red' ? '🔴 Red' : '⚫ Black';
            const colorStyle = choice === 'red' ? 'color: var(--error);' : 'color: #1F2937;';
            document.getElementById('selectedColor').innerHTML = colorText;
            document.getElementById('selectedColor').style = colorStyle;
        }

        function playGame() {
            if (isPlaying) return;
            
            const betAmount = parseFloat(document.getElementById('betAmount').value);
            
            if (betAmount <= 0) {
                showResult('Please enter a valid bet amount', false);
                return;
            }
            
            if (betAmount > balance) {
                showResult('Insufficient balance!', false);
                return;
            }
            
            balance -= betAmount;
            updateBalance();
            isPlaying = true;
            
            document.getElementById('resultMessage').style.display = 'none';
            
            switch(currentGame) {
                case 'slots':
                    playSlots(betAmount);
                    break;
                case 'roulette':
                    playRoulette(betAmount);
                    break;
                case 'dice':
                    playDice(betAmount);
                    break;
                case 'crash':
                    playCrash(betAmount);
                    break;
            }
        }

        function playSlots(betAmount) {
            const symbols = ['🍒', '🍋', '🍊', '🍇', '💎', '⭐', '7️⃣'];
            const reels = [
                document.getElementById('reel1'),
                document.getElementById('reel2'),
                document.getElementById('reel3')
            ];
            
            // Add spinning class
            reels.forEach(reel => reel.classList.add('spinning'));
            
            // Spin animation
            let spinCount = 0;
            const spinInterval = setInterval(() => {
                reels.forEach(reel => {
                    reel.textContent = symbols[Math.floor(Math.random() * symbols.length)];
                });
                spinCount++;
                
                if (spinCount >= 20) {
                    clearInterval(spinInterval);
                    reels.forEach(reel => reel.classList.remove('spinning'));
                    
                    // Determine result
                    const results = reels.map(reel => reel.textContent);
                    let multiplier = 0;
                    
                    if (results[0] === results[1] && results[1] === results[2]) {
                        // All match
                        if (results[0] === '💎') multiplier = 50;
                        else if (results[0] === '7️⃣') multiplier = 25;
                        else if (results[0] === '⭐') multiplier = 15;
                        else multiplier = 10;
                    } else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
                        // Two match
                        multiplier = 2;
                    }
                    
                    const payout = betAmount * multiplier;
                    const won = multiplier > 0;
                    
                    if (won) {
                        balance += payout;
                        updateBalance();
                        showResult(`🎉 You won $${payout.toFixed(2)}! (${multiplier}x)`, true);
                    } else {
                        showResult(`💔 Try again! Better luck next time.`, false);
                    }
                    
                    addToHistory('Slots', betAmount, multiplier, payout, won);
                    isPlaying = false;
                }
            }, 100);
        }

        function playRoulette(betAmount) {
            const wheel = document.getElementById('rouletteWheel');
            wheel.classList.add('spinning');
            
            setTimeout(() => {
                wheel.classList.remove('spinning');
                
                const isRed = Math.random() < 0.5;
                const won = (isRed && rouletteChoice === 'red') || (!isRed && rouletteChoice === 'black');
                const multiplier = won ? 2 : 0;
                const payout = won ? betAmount * 2 : 0;
                
                if (won) {
                    balance += payout;
                    updateBalance();
                    showResult(`🎉 ${isRed ? '🔴 Red' : '⚫ Black'} wins! You won $${payout.toFixed(2)}!`, true);
                } else {
                    showResult(`💔 ${isRed ? '🔴 Red' : '⚫ Black'} wins! Better luck next time.`, false);
                }
                
                addToHistory('Roulette', betAmount, multiplier, payout, won);
                isPlaying = false;
            }, 3000);
        }

        function playDice(betAmount) {
            const dice1 = document.getElementById('dice1');
            const dice2 = document.getElementById('dice2');
            
            dice1.classList.add('rolling');
            dice2.classList.add('rolling');
            
            let rollCount = 0;
            const rollInterval = setInterval(() => {
                dice1.textContent = Math.floor(Math.random() * 6) + 1;
                dice2.textContent = Math.floor(Math.random() * 6) + 1;
                rollCount++;
                
                if (rollCount >= 15) {
                    clearInterval(rollInterval);
                    dice1.classList.remove('rolling');
                    dice2.classList.remove('rolling');
                    
                    const d1 = parseInt(dice1.textContent);
                    const d2 = parseInt(dice2.textContent);
                    const total = d1 + d2;
                    const won = total > 7;
                    const multiplier = won ? 2 : 0;
                    const payout = won ? betAmount * 2 : 0;
                    
                    if (won) {
                        balance += payout;
                        updateBalance();
                        showResult(`🎉 You rolled ${total}! You won $${payout.toFixed(2)}!`, true);
                    } else {
                        showResult(`💔 You rolled ${total}. Better luck next time!`, false);
                    }
                    
                    addToHistory('Dice', betAmount, multiplier, payout, won);
                    isPlaying = false;
                }
            }, 100);
        }

        function playCrash(betAmount) {
            crashMultiplier = 1.00;
            const crashPoint = (Math.random() * 5 + 1).toFixed(2);
            const display = document.getElementById('crashMultiplier');
            display.classList.remove('crashed');
            
            document.getElementById('playBtn').style.display = 'none';
            document.getElementById('cashoutBtn').style.display = 'block';
            
            crashInterval = setInterval(() => {
                crashMultiplier += 0.01;
                display.textContent = crashMultiplier.toFixed(2) + 'x';
                
                if (crashMultiplier >= crashPoint) {
                    clearInterval(crashInterval);
                    display.classList.add('crashed');
                    display.textContent = 'CRASHED!';
                    
                    document.getElementById('playBtn').style.display = 'block';
                    document.getElementById('cashoutBtn').style.display = 'none';
                    
                    showResult(`💥 Crashed at ${crashPoint}x! You lost $${betAmount.toFixed(2)}`, false);
                    addToHistory('Crash', betAmount, 0, 0, false);
                    isPlaying = false;
                }
            }, 100);
        }

        function cashout() {
            if (!isPlaying || currentGame !== 'crash') return;
            
            clearInterval(crashInterval);
            const betAmount = parseFloat(document.getElementById('betAmount').value);
            const payout = betAmount * crashMultiplier;
            
            balance += payout;
            updateBalance();
            
            document.getElementById('playBtn').style.display = 'block';
            document.getElementById('cashoutBtn').style.display = 'none';
            
            showResult(`🎉 Cashed out at ${crashMultiplier.toFixed(2)}x! You won $${payout.toFixed(2)}!`, true);
            addToHistory('Crash', betAmount, crashMultiplier, payout, true);
            isPlaying = false;
        }

        function showResult(message, isWin) {
            const resultDiv = document.getElementById('resultMessage');
            resultDiv.textContent = message;
            resultDiv.className = 'result-message ' + (isWin ? 'win' : 'lose');
            resultDiv.style.display = 'block';
        }

        function addToHistory(game, betAmount, multiplier, payout, won) {
            stats.totalBets++;
            stats.totalWagered += betAmount;
            if (won) {
                stats.totalWins++;
                stats.totalWinnings += payout;
            }
            updateStats();
            
            const now = new Date();
            const time = now.toLocaleTimeString();
            
            history.unshift({
                time,
                game,
                betAmount,
                multiplier,
                payout,
                won
            });
            
            if (history.length > 20) history.pop();
            
            updateHistoryTable();
        }

        function updateHistoryTable() {
            const tbody = document.getElementById('historyTableBody');
            
            if (history.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No betting history yet. Start playing to see your results!</td></tr>';
                return;
            }
            
            tbody.innerHTML = history.map(h => `
                <tr>
                    <td>${h.time}</td>
                    <td>${h.game}</td>
                    <td>$${h.betAmount.toFixed(2)}</td>
                    <td>${h.multiplier > 0 ? h.multiplier.toFixed(2) + 'x' : '-'}</td>
                    <td>$${h.payout.toFixed(2)}</td>
                    <td><span class="badge ${h.won ? 'badge-win' : 'badge-lose'}">${h.won ? 'WIN' : 'LOSE'}</span></td>
                </tr>
            `).join('');
        }

        function updateBalance() {
            document.getElementById('balanceAmount').textContent = balance.toFixed(2);
        }

        function updateStats() {
            document.getElementById('totalBets').textContent = stats.totalBets;
            document.getElementById('totalWins').textContent = stats.totalWins;
            
            const netProfit = stats.totalWinnings - stats.totalWagered;
            document.getElementById('netProfit').textContent = '$' + netProfit.toFixed(2);
            document.getElementById('netProfit').style.color = netProfit >= 0 ? 'var(--success)' : 'var(--error)';
            
            const winRate = stats.totalBets > 0 ? (stats.totalWins / stats.totalBets * 100).toFixed(1) : 0;
            document.getElementById('winRate').textContent = winRate + '%';
        }

        function openDepositModal() {
            document.getElementById('depositModal').classList.add('active');
        }

        function closeDepositModal() {
            document.getElementById('depositModal').classList.remove('active');
        }

        function setDepositAmount(amount) {
            document.getElementById('depositAmount').value = amount;
        }

        function deposit() {
            const amount = parseFloat(document.getElementById('depositAmount').value);
            if (amount > 0) {
                balance += amount;
                updateBalance();
                closeDepositModal();
                showResult(`✅ Successfully deposited $${amount.toFixed(2)}!`, true);
                setTimeout(() => {
                    document.getElementById('resultMessage').style.display = 'none';
                }, 3000);
            }
        }

        // Close modal when clicking outside
        document.getElementById('depositModal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeDepositModal();
            }
        });
