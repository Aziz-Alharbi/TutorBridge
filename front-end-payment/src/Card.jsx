function Card() {
    return (
        <div className="card">
            <h1 className="card-title">Menu</h1>
            
            <div className="card-container">
                <div className="small-card-one">
                    <h2 className="small-card-title-one">My Basket</h2>
                    {/* Add content for card 1 */}
                </div>

                <div className="small-card-two">
                    <h2 className="small-card-title-two">Make Payment</h2>
                    {/* Add content for card 2 */}
                </div>

                <div className="small-card-three">
                    <h2 className="small-card-title-three">Saved Payment Options</h2>
                    {/* Add content for card 3 */}
                </div>

                <div className="small-card-four">
                    <h2 className="small-card-title-four">Active subscriptions</h2>
                    {/* Add content for card 4 */}
                </div>
            </div>
        </div>
    );
}

export default Card;