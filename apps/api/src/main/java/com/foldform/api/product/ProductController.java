package com.foldform.api.product;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api/v1/products")
public class ProductController{
 private final ProductRepository products;
 public ProductController(ProductRepository products){this.products=products;}
 @GetMapping public List<ProductResponse> listProducts(){return products.findAllByActiveTrueOrderByCreatedAtDesc().stream().map(ProductResponse::from).toList();}
 @GetMapping("/{slug}") public ProductResponse getProduct(@PathVariable String slug){return products.findBySlugAndActiveTrue(slug).map(ProductResponse::from).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));}
 public record ProductResponse(UUID id,String slug,String name,String category,BigDecimal price,String color,String imageUrl){
  static ProductResponse from(ProductEntity p){return new ProductResponse(p.getId(),p.getSlug(),p.getName(),p.getCategory(),p.getPrice(),p.getColor(),p.getImageUrl());}
 }
}