import Product from '../models/Product.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      size,
      color,
      brand,
      sort,
      trending,
      newArrival,
      bestSeller,
      limit,
    } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${category}$`, 'i');
    }

    if (search && search.trim()) {
      const q = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(q, 'i');
      filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { category: regex }];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }

    if (size && size !== 'All') {
      filter.sizes = size;
    }

    if (color && color !== 'All') {
      filter['colors.name'] = new RegExp(`^${color}$`, 'i');
    }

    if (brand && brand !== 'All') {
      filter.brand = new RegExp(`^${brand}$`, 'i');
    }

    if (trending === 'true') filter.isTrending = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (bestSeller === 'true') filter.isBestSeller = true;

    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'popularity':
        sortOption = { popularity: -1, rating: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1, numReviews: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { popularity: -1, createdAt: -1 };
    }

    let query = Product.find(filter).sort(sortOption);
    if (limit && !Number.isNaN(Number(limit))) {
      query = query.limit(Number(limit));
    }

    const products = await query;

    // Also return available filter facets for the UI
    const allProducts = await Product.find({}, 'brand sizes colors.name category price');
    const facets = {
      brands: [...new Set(allProducts.map((p) => p.brand))].sort(),
      sizes: [...new Set(allProducts.flatMap((p) => p.sizes))],
      colors: [...new Set(allProducts.flatMap((p) => p.colors.map((c) => c.name)))].sort(),
      categories: ['Men', 'Women', 'Shoes', 'Accessories'],
      priceRange: {
        min: allProducts.length ? Math.min(...allProducts.map((p) => p.price)) : 0,
        max: allProducts.length ? Math.max(...allProducts.map((p) => p.price)) : 20000,
      },
    };

    res.json({ products, count: products.length, facets });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const product = isObjectId
      ? await Product.findById(id)
      : await Product.findOne({ slug: id.toLowerCase() });

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
    })
      .sort({ popularity: -1 })
      .limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
};

export const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Please provide a rating between 1 and 5.' });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: 'Please write a short review comment.' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const alreadyReviewed = product.reviews.find(
      (r) => String(r.user) === String(req.user._id)
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this product.' });
    }

    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews).toFixed(1)
    );

    await product.save();
    res.status(201).json({ product, message: 'Thank you for your review.' });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      brand,
      category,
      originalPrice,
      price,
      images,
      sizes,
      colors,
      stock,
      isTrending,
      isNewArrival,
      isBestSeller,
      material,
      care,
    } = req.body;

    if (!name || !description || !category || price === undefined || !images?.length) {
      return res.status(400).json({
        message: 'Name, description, category, price, and at least one image are required.',
      });
    }

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      brand: brand?.trim() || 'VYBORA Studio',
      category,
      originalPrice: Number(originalPrice) || Number(price),
      price: Number(price),
      images: Array.isArray(images) ? images.filter(Boolean) : [images],
      sizes: Array.isArray(sizes) && sizes.length ? sizes : ['S', 'M', 'L', 'XL'],
      colors:
        Array.isArray(colors) && colors.length
          ? colors
          : [{ name: 'Obsidian', hex: '#141414' }],
      stock: Number(stock ?? 20),
      isTrending: Boolean(isTrending),
      isNewArrival: Boolean(isNewArrival),
      isBestSeller: Boolean(isBestSeller),
      material: material || 'Premium blend fabric',
      care: care || 'Gentle cold wash or dry clean.',
      popularity: 60,
    });

    res.status(201).json({ product, message: 'Product created.' });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const allowedFields = [
      'name',
      'description',
      'brand',
      'category',
      'originalPrice',
      'price',
      'images',
      'sizes',
      'colors',
      'stock',
      'isTrending',
      'isNewArrival',
      'isBestSeller',
      'material',
      'care',
      'popularity',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();
    res.json({ product, message: 'Product updated.' });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};
