const Wishlist = require('../models/Wishlist');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @GET /api/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('items.product', 'name brand images price mrp discount ratings stock');
    if (!wishlist) return res.json({ success: true, wishlist: { items: [] } });
    res.json({ success: true, wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/wishlist/add
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) wishlist = new Wishlist({ user: req.user._id, items: [] });

    const exists = wishlist.items.find(i => i.product.toString() === productId);
    if (exists) return res.status(400).json({ success: false, message: 'Already in wishlist' });

    wishlist.items.push({ product: productId });
    await wishlist.save();
    res.json({ success: true, message: 'Added to wishlist' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/wishlist/remove/:productId
exports.removeFromWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) return res.status(404).json({ success: false, message: 'Wishlist not found' });
    wishlist.items = wishlist.items.filter(i => i.product.toString() !== req.params.productId);
    await wishlist.save();
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/wishlist/move-to-cart/:productId
exports.moveToCart = async (req, res) => {
  try {
    const { size, color } = req.body;
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const exists = cart.items.find(i => i.product.toString() === req.params.productId);
    if (!exists) {
      cart.items.push({
        product: product._id, name: product.name, brand: product.brand,
        image: product.images[0] || '', price: product.price, mrp: product.mrp,
        size, color, quantity: 1
      });
      await cart.save();
    }

    // Remove from wishlist
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.items = wishlist.items.filter(i => i.product.toString() !== req.params.productId);
      await wishlist.save();
    }
    res.json({ success: true, message: 'Moved to cart' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
